-- Plata-Life feature migration 0002
-- Run this on the isolated Preview Neon branch first.
-- Adds scheduled recurring income and bill reminders; no existing rows are changed.
CREATE TABLE IF NOT EXISTS public.recurring_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.financial_accounts(id) ON DELETE RESTRICT,
  category_id uuid NULL REFERENCES public.transaction_categories(id) ON DELETE SET NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN ('income','expense')),
  amount numeric NOT NULL CHECK (amount > 0),
  currency character(3) NOT NULL DEFAULT 'GTQ',
  description text NOT NULL CHECK (length(description) BETWEEN 2 AND 120),
  frequency text NOT NULL CHECK (frequency IN ('weekly','biweekly','monthly','yearly')),
  next_due_on date NOT NULL,
  reminder_days integer NOT NULL DEFAULT 3 CHECK (reminder_days BETWEEN 0 AND 30),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recurring_payments_user_due
  ON public.recurring_payments(user_id, is_active, next_due_on);
