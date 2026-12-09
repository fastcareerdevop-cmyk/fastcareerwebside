import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import jwt from 'jsonwebtoken';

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

function settings() {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_OTP_TEMPLATE_ID;
  const secret = process.env.JWT_SECRET;
  if (!authKey || !templateId || !secret) {
    throw new CandidateOtpError(503, 'Mobile verification is currently unavailable.');
  }
  return { authKey, templateId, secret };
}

function codeDigest(secret: string, purpose: Purpose, subject: string, phone: string, code: string) {
  return createHmac('sha256', secret).update(JSON.stringify([purpose, subject, phone, code])).digest();
}

async function verifyApi(phone: string, code: string, verification: boolean) {
  const { authKey, templateId } = settings();
  const endpoint = new URL(verification ? 'https://control.msg91.com/api/v5/otp/verify' : 'https://control.msg91.com/api/v5/otp');
  endpoint.searchParams.set('mobile', phone.slice(1));
  endpoint.searchParams.set('otp', code);
  if (!verification) {
    endpoint.searchParams.set('template_id', templateId);
    endpoint.searchParams.set('otp_expiry', '10');
  }
  try {
    const response = await fetch(endpoint, {
      method: verification ? 'GET' : 'POST',
      headers: { authkey: authKey, Accept: 'application/json' },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 429) throw new CandidateOtpError(429, 'Too many OTP attempts. Please wait before requesting a new code.');
    if (verification && (response.status === 400 || response.status === 404)) return null;
    if (!response.ok) throw new Error('OTP provider request failed.');
    return await response.json() as { type?: string; message?: string };
  } catch (error) {
    if (error instanceof CandidateOtpError) throw error;
    throw new CandidateOtpError(503, 'Mobile verification is currently unavailable. Please try again.');
  }
}

export async function sendCandidateOtp(account: Account, purpose: Purpose) {
  const phone = registeredNumber(account);
  if (!phone) throw new CandidateOtpError(409, 'No valid mobile number is registered. Please contact FAST Careers for help.');
  const { secret } = settings();
  const subject = String(account.id ?? account._id);
  const code = randomInt(100000, 1000000).toString();
  const verification = await verifyApi(phone, code, false);
  if (verification?.type !== 'success') {
    throw new CandidateOtpError(503, 'Could not send a mobile OTP. Please try again.');
  }
  const challenge = jwt.sign({ phone, digest: codeDigest(secret, purpose, subject, phone, code).toString('hex') }, secret, {
    audience: purpose,
    subject,
    expiresIn: '10m',
  });
  return { otpRequired: true as const, challenge, phoneLastFour: phone.slice(-4) };
}

export async function checkCandidateOtp(account: Account, purpose: Purpose, challenge: unknown, code: unknown) {
  if (typeof challenge !== 'string' || challenge.length > 2048 || typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new CandidateOtpError(400, 'Enter the 6-digit OTP sent to your mobile number.');
  }
  const { secret } = settings();
  const phone = registeredNumber(account);
  const subject = String(account.id ?? account._id);
  const invalidOtp = () => new CandidateOtpError(400, 'Incorrect or expired OTP. Try again or request a new code.');
  let claims;
  try {
    claims = jwt.verify(challenge, secret, {
      algorithms: ['HS256'],
      audience: purpose,
      subject,
    });
  } catch {
    throw invalidOtp();
  }
  if (!phone || typeof claims === 'string' || claims.phone !== phone || typeof claims.digest !== 'string' || !/^[a-f0-9]{64}$/.test(claims.digest)) {
    throw invalidOtp();
  }
  const result = await verifyApi(phone, code, true);
  const expectedDigest = codeDigest(secret, purpose, subject, phone, code);
  if (result?.type !== 'success' || !/^otp verified(?: success(?:fully)?)?[.!]?$/i.test(result.message?.trim() ?? '') ||
    !timingSafeEqual(Buffer.from(claims.digest, 'hex'), expectedDigest)) throw invalidOtp();
}
