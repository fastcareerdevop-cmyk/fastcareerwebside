CREATE TABLE IF NOT EXISTS public.candidate_sms_otp (
  phone_key TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,
  scope TEXT NOT NULL,
  code_hash TEXT,
  sent_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  delivered BOOLEAN NOT NULL DEFAULT FALSE
);
