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
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
  const secret = process.env.JWT_SECRET;
  if (!accountSid || !authToken || !serviceSid || !secret) {
    throw new CandidateOtpError(503, 'Mobile verification is currently unavailable.');
  }
  return { accountSid, authToken, serviceSid, secret };
}

async function verifyApi(endpoint: 'Verifications' | 'VerificationCheck', fields: Record<string, string>) {
  const { accountSid, authToken, serviceSid } = settings();
  try {
    const response = await fetch(`https://verify.twilio.com/v2/Services/${encodeURIComponent(serviceSid)}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(fields),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 429) throw new CandidateOtpError(429, 'Too many OTP attempts. Please wait before requesting a new code.');
    if (endpoint === 'VerificationCheck' && [400, 404].includes(response.status)) return null;
    if (!response.ok) throw new Error('OTP provider request failed.');
    return await response.json() as { sid?: string; status?: string; to?: string };
  } catch (error) {
    if (error instanceof CandidateOtpError) throw error;
    throw new CandidateOtpError(503, 'Mobile verification is currently unavailable. Please try again.');
  }
}

export async function sendCandidateOtp(account: Account, purpose: Purpose) {
  const phone = registeredNumber(account);
  if (!phone) throw new CandidateOtpError(409, 'No valid mobile number is registered. Please contact FAST Careers for help.');
  const { secret } = settings();
  const verification = await verifyApi('Verifications', { To: phone, Channel: 'sms' });
  if (verification?.status !== 'pending' || !verification.sid) {
    throw new CandidateOtpError(503, 'Could not send a mobile OTP. Please try again.');
  }
  const challenge = jwt.sign({ phone, verificationSid: verification.sid }, secret, {
    audience: purpose,
    subject: String(account.id ?? account._id),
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
  const invalidOtp = () => new CandidateOtpError(400, 'Incorrect or expired OTP. Try again or request a new code.');
  let claims;
  try {
    claims = jwt.verify(challenge, secret, {
      algorithms: ['HS256'],
      audience: purpose,
      subject: String(account.id ?? account._id),
    });
  } catch {
    throw invalidOtp();
  }
  if (!phone || typeof claims === 'string' || claims.phone !== phone || typeof claims.verificationSid !== 'string') {
    throw invalidOtp();
  }
  const result = await verifyApi('VerificationCheck', { VerificationSid: claims.verificationSid, Code: code });
  if (result?.status !== 'approved' || result.to !== phone) throw invalidOtp();
}
