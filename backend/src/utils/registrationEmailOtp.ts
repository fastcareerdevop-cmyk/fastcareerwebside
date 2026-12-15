import { createHmac, randomInt, randomUUID } from 'node:crypto';
import mongoose, { Schema } from 'mongoose';
import prisma from '../config/prisma';
import { sendRegistrationEmailOtp } from './emailService';

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const RESEND_DELAY_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const RegistrationOtp = mongoose.model('RegistrationEmailOtp', new Schema({
  _id: { type: String, required: true },
  challenge: { type: String, required: true },
  codeHash: String,
  sentAt: { type: Date, required: true, expires: OTP_LIFETIME_MS / 1000 },
  attempts: { type: Number, required: true },
  delivered: { type: Boolean, required: true },
}));

export class RegistrationEmailOtpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const unavailable = () => new RegistrationEmailOtpError(503, 'Registration OTP delivery is temporarily unavailable. Please try again.');
const invalid = () => new RegistrationEmailOtpError(400, 'Incorrect or expired verification code. Try again or request a new code.');

export function normalizeRegistrationEmail(input: unknown) {
  const email = typeof input === 'string' ? input.trim().toLowerCase() : '';
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email) ? email : '';
}

function otpDigest(...parts: string[]) {
  const secret = process.env.JWT_SECRET;
  if (!secret || (!prisma && mongoose.connection.readyState !== 1)) {
    console.error('[Registration OTP]', !secret ? 'Missing JWT_SECRET' : 'Database unavailable');
    throw unavailable();
  }
  return createHmac('sha256', secret).update(JSON.stringify(['registration-email', ...parts])).digest('hex');
}

// Check once per process. Existing installations need no DDL privileges.
let tableReady: Promise<void> | undefined;
async function ensureOtpTable() {
  const [row] = await prisma.$queryRaw<{ present: boolean }[]>`
    SELECT to_regclass('public.registration_email_otp') IS NOT NULL AS present
  `;
  if (!row.present) {
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS public.registration_email_otp (
        email_key TEXT PRIMARY KEY,
        challenge TEXT NOT NULL,
        code_hash TEXT,
        sent_at TIMESTAMPTZ NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        delivered BOOLEAN NOT NULL DEFAULT FALSE
      )
    `;
  }
}

export async function issueRegistrationEmailOtp(email: string) {
  const emailKey = otpDigest(email);
  const challenge = randomUUID();
  const code = String(randomInt(100000, 1000000));
  const codeHash = otpDigest(email, challenge, code);
  const now = new Date();
  const resendBefore = new Date(now.getTime() - RESEND_DELAY_MS);
  const wait = () => new RegistrationEmailOtpError(429, 'Please wait 60 seconds before requesting another code.');

  let stage = 'reserve code';
  try {
    if (prisma) {
      stage = 'initialize registration_email_otp';
      tableReady ??= ensureOtpTable().catch(error => {
        tableReady = undefined;
        throw error;
      });
      await tableReady;
      stage = 'reserve code';
      const reserved = await prisma.$executeRaw`
        INSERT INTO public.registration_email_otp (email_key, challenge, code_hash, sent_at)
        VALUES (${emailKey}, ${challenge}, ${codeHash}, ${now})
        ON CONFLICT (email_key) DO UPDATE SET
          challenge = EXCLUDED.challenge, code_hash = EXCLUDED.code_hash, sent_at = EXCLUDED.sent_at,
          attempts = 0, delivered = FALSE
        WHERE registration_email_otp.sent_at <= ${resendBefore}
      `;
      if (!reserved) throw wait();
    } else {
      try {
        await RegistrationOtp.updateOne({ _id: emailKey, sentAt: { $lte: resendBefore } }, {
          $set: { challenge, codeHash, sentAt: now, attempts: 0, delivered: false },
        }, { upsert: true });
      } catch (error) {
        if ((error as { code?: number }).code === 11000) throw wait();
        throw error;
      }
    }

    stage = 'send email';
    await sendRegistrationEmailOtp(email, code);
    stage = 'record delivery';
    if (prisma) {
      await prisma.$executeRaw`
        UPDATE public.registration_email_otp SET delivered = TRUE
        WHERE email_key = ${emailKey} AND challenge = ${challenge}
      `;
    } else {
      await RegistrationOtp.updateOne({ _id: emailKey, challenge }, { $set: { delivered: true } });
    }
    return { challenge };
  } catch (error) {
    if (error instanceof RegistrationEmailOtpError) throw error;
    console.error('[Registration OTP] Failed to', stage);
    throw unavailable();
  }
}

export async function checkRegistrationEmailOtp(email: string, challenge: unknown, code: unknown, consume = true) {
  if (typeof challenge !== 'string' || !/^[a-f0-9-]{36}$/.test(challenge) ||
      typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new RegistrationEmailOtpError(400, 'Enter the 6-digit verification code before registering.');
  }
  const emailKey = otpDigest(email);
  const codeHash = otpDigest(email, challenge, code);
  const expiresBefore = new Date(Date.now() - OTP_LIFETIME_MS);
  try {
    if (prisma) {
      const [result] = await prisma.$queryRaw<{ verified: boolean }[]>`
        UPDATE public.registration_email_otp
        SET attempts = attempts + CASE WHEN code_hash <> ${codeHash} THEN 1 ELSE 0 END,
            code_hash = CASE WHEN code_hash = ${codeHash} AND ${consume} THEN NULL ELSE code_hash END
        WHERE email_key = ${emailKey} AND challenge = ${challenge} AND delivered = TRUE
          AND sent_at > ${expiresBefore} AND attempts < ${MAX_ATTEMPTS} AND code_hash IS NOT NULL
        RETURNING COALESCE(code_hash = ${codeHash}, TRUE) AS verified
      `;
      if (result?.verified) return;
    } else {
      const active = {
        _id: emailKey, challenge, delivered: true,
        sentAt: { $gt: expiresBefore }, attempts: { $lt: MAX_ATTEMPTS },
      };
      const match = { ...active, codeHash };
      const verified = consume
        ? await RegistrationOtp.findOneAndUpdate(match, { $unset: { codeHash: 1 } })
        : await RegistrationOtp.exists(match);
      if (verified) return;
      await RegistrationOtp.updateOne({
        ...active, codeHash: { $exists: true, $ne: codeHash },
      }, { $inc: { attempts: 1 } });
    }
  } catch {
    throw unavailable();
  }
  throw invalid();
}
