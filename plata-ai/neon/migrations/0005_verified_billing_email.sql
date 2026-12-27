-- Plata-Life migration 0005: bind Recurrente purchases only to verified application emails.
ALTER TABLE public.app_users
  ADD COLUMN IF NOT EXISTS email_verified boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS app_users_verified_email_idx
  ON public.app_users (lower(email))
  WHERE email_verified = true AND email IS NOT NULL;
