-- Plata-Life migration 0004: Recurrente subscription lifecycle and webhook idempotency.
-- Applied to isolated Preview branch plata-life-auth-preview.
-- Do not run against Production until explicitly approved.
BEGIN;
CREATE TABLE IF NOT EXISTS public.app_subscriptions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
 provider text NOT NULL DEFAULT 'recurrente' CHECK (provider = 'recurrente'),
 provider_subscription_id text NOT NULL UNIQUE,
 provider_customer_id text,
 provider_product_id text,
 provider_action_id text,
 plan_code text NOT NULL CHECK (plan_code IN ('pro','premium')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','past_due','paused','unpaid','canceled','incomplete')),
 currency character(3) NOT NULL DEFAULT 'GTQ' CHECK (currency = 'GTQ'),
 amount_in_cents integer NOT NULL CHECK (amount_in_cents > 0),
 current_period_start timestamptz,
 current_period_end timestamptz,
 cancel_at_period_end boolean NOT NULL DEFAULT false,
 last_payment_id text,
 last_event_id text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS app_subscriptions_user_status_idx ON public.app_subscriptions(user_id,status,updated_at DESC);
CREATE INDEX IF NOT EXISTS app_subscriptions_customer_idx ON public.app_subscriptions(provider_customer_id);
CREATE TABLE IF NOT EXISTS public.billing_webhook_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 provider text NOT NULL DEFAULT 'recurrente' CHECK (provider = 'recurrente'),
 provider_message_id text NOT NULL UNIQUE,
 event_type text NOT NULL,
 provider_object_id text,
 matched_user_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
 outcome text NOT NULL DEFAULT 'received',
 received_at timestamptz NOT NULL DEFAULT now(),
 processed_at timestamptz
);
CREATE INDEX IF NOT EXISTS billing_webhook_events_received_idx ON public.billing_webhook_events(received_at DESC);
COMMIT;
