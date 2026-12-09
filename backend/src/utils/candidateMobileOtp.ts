import { createHmac, randomInt, randomUUID } from 'node:crypto';
import prisma from '../config/prisma';

type Purpose = 'candidate-login' | 'candidate-registration' | 'candidate-new-account';
type Account = { id?: unknown; _id?: unknown; phone?: unknown; personalDetails?: { phone?: unknown } };

export const candidateMobileOtpRequired = () => process.env.CANDIDATE_MOBILE_OTP_REQUIRED === 'true';

function registeredNumber(account: Account) {
  for (const value of [account.phone, account.personalDetails?.phone]) {
    if (typeof value !== 'string') continue;
    const digits = value.replace(/\D/g, '');
    const phone = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    if (/^\d{10}$/.test(phone)) return `+91${phone}`;
  }
  return null;
}

export class CandidateOtpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const unavailable = () => new CandidateOtpError(503, 'Mobile verification is currently unavailable. Please try again.');
const invalidOtp = () => new CandidateOtpError(400, 'Incorrect or expired OTP. Try again or request a new code.');
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

function verificationSettings() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !prisma) throw unavailable();
  return { secret, db: prisma };
}

function digest(secret: string, fields: string[]) {
  return createHmac('sha256', secret).update(JSON.stringify(fields)).digest('hex');
}

async function sendSms(endpoint: URL, fields: Record<string, string>) {
  endpoint.search = new URLSearchParams(fields).toString();
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 429) {
      throw new CandidateOtpError(429, 'SMS delivery is busy. Please wait before requesting a new code.');
    }
    if (!response.ok) throw unavailable();
    const result = await response.json() as { status?: unknown; return?: unknown } | null;
    if (result?.return === false || (result?.status !== undefined &&
      (typeof result.status !== 'string' || result.status.trim().toLowerCase() !== 'success')) ||
      (result?.status === undefined && result?.return !== true)) throw unavailable();
  } catch (error) {
    if (error instanceof CandidateOtpError) throw error;
    // Provider errors can include a URL containing the key and the SMS body.
    throw unavailable();
  }
}

export async function sendCandidateOtp(account: Account, purpose: Purpose) {
  const phone = registeredNumber(account);
  if (!phone) throw new CandidateOtpError(409, 'No valid mobile number is registered. Please contact FAST Careers for help.');
  const { secret, db } = verificationSettings();
  const {
    YOURBULKSMS_API_URL: apiUrl,
    YOURBULKSMS_AUTH_KEY: authkey,
    YOURBULKSMS_SENDER_ID: sender,
    YOURBULKSMS_ROUTE: route,
    YOURBULKSMS_DLT_TEMPLATE_ID: templateId,
    YOURBULKSMS_OTP_MESSAGE: message,
  } = process.env;
  if (!apiUrl || !authkey || !sender || !route || !templateId || message?.split('{OTP}').length !== 2) throw unavailable();
  const endpoint = URL.canParse(apiUrl) ? new URL(apiUrl) : null;
  if (!endpoint || endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
    throw unavailable();
  }

  const subject = String(account.id ?? account._id);
  const phoneKey = digest(secret, ['phone', phone]);
  const challenge = randomUUID();
  const code = randomInt(100000, 1000000).toString();
  const codeHash = digest(secret, ['code', challenge, purpose, subject, phone, code]);
  const scope = digest(secret, ['scope', purpose, subject]);
  try {
    const reserved = await db.$executeRaw`
      INSERT INTO public.candidate_sms_otp (phone_key, challenge, scope, code_hash, sent_at, attempts)
      VALUES (${phoneKey}, ${challenge}, ${scope}, ${codeHash}, NOW(), 0)
      ON CONFLICT (phone_key) DO UPDATE SET
        challenge = EXCLUDED.challenge, scope = EXCLUDED.scope, code_hash = EXCLUDED.code_hash,
        sent_at = EXCLUDED.sent_at, attempts = 0, delivered = FALSE
      WHERE candidate_sms_otp.sent_at <= NOW() - INTERVAL '60 seconds'
    `;
    if (!reserved) throw new CandidateOtpError(429, 'Please wait 60 seconds before requesting another OTP.');
    await sendSms(endpoint, {
      authkey, sender, route, mobiles: phone.slice(-10), country: '0',
      message: message.replace('{OTP}', code), DLT_TE_ID: templateId, response: 'json',
    });
    await db.$executeRaw`
      UPDATE public.candidate_sms_otp SET delivered = TRUE
      WHERE phone_key = ${phoneKey} AND challenge = ${challenge}
    `;
    return { otpRequired: true as const, challenge, phoneLastFour: phone.slice(-4) };
  } catch (error) {
    if (error instanceof CandidateOtpError) throw error;
    throw unavailable();
  }
}

export async function checkCandidateOtp(account: Account, purpose: Purpose, challenge: unknown, code: unknown) {
  if (typeof challenge !== 'string' || !uuidPattern.test(challenge) || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new CandidateOtpError(400, 'Enter the 6-digit OTP sent to your mobile number.');
  }
  const phone = registeredNumber(account);
  if (!phone) throw invalidOtp();
  const { secret, db } = verificationSettings();
  const subject = String(account.id ?? account._id);
  const phoneKey = digest(secret, ['phone', phone]);
  const scope = digest(secret, ['scope', purpose, subject]);
  const codeHash = digest(secret, ['code', challenge, purpose, subject, phone, code]);
  try {
    const [result] = await db.$queryRaw<{ verified: boolean }[]>`
      UPDATE public.candidate_sms_otp
      SET attempts = attempts + 1,
        code_hash = CASE WHEN code_hash = ${codeHash} THEN NULL ELSE code_hash END
      WHERE phone_key = ${phoneKey} AND challenge = ${challenge} AND scope = ${scope}
        AND delivered = TRUE AND attempts < 5 AND code_hash IS NOT NULL
        AND sent_at > NOW() - INTERVAL '10 minutes'
      RETURNING code_hash IS NULL AS verified
    `;
    if (!result?.verified) throw invalidOtp();
  } catch (error) {
    if (error instanceof CandidateOtpError) throw error;
    throw unavailable();
  }
}
