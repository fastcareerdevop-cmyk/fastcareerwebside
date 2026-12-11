CREATE TABLE IF NOT EXISTS public.registration_email_otp (
  email_key TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,
  code_hash TEXT,
  sent_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  delivered BOOLEAN NOT NULL DEFAULT FALSE
);
