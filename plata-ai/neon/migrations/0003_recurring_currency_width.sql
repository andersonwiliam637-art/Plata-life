-- Plata-Life migration 0003
-- Correct the recurring-payment currency width on databases that already applied 0002.
-- The app uses GTQ and must store all three letters.
ALTER TABLE public.recurring_payments
  ALTER COLUMN currency TYPE character(3)
  USING rtrim(currency::text)::character(3);

ALTER TABLE public.recurring_payments
  ALTER COLUMN currency SET DEFAULT 'GTQ';
