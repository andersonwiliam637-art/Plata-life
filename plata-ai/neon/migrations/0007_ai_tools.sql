-- Plata-Life migration 0007: monthly quotas for Gemini-powered features.
-- Apply to isolated Preview first; validate before Production.
BEGIN;
CREATE TABLE IF NOT EXISTS public.ai_monthly_usage (
  user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  feature text NOT NULL CHECK (feature IN ('receipt_scan', 'assistant')),
  period_start date NOT NULL,
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  usage_limit integer NOT NULL CHECK (usage_limit > 0),
  input_tokens bigint NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
  output_tokens bigint NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, feature, period_start)
);
CREATE INDEX IF NOT EXISTS ai_monthly_usage_period_idx ON public.ai_monthly_usage (period_start, feature);
ALTER TABLE public.ai_monthly_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_monthly_usage FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ai_monthly_usage_scope ON public.ai_monthly_usage;
CREATE POLICY ai_monthly_usage_scope ON public.ai_monthly_usage FOR ALL
USING (current_setting('app.plata_life_service_role', true) = 'true' OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), ''))
WITH CHECK (current_setting('app.plata_life_service_role', true) = 'true' OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), ''));
COMMIT;
