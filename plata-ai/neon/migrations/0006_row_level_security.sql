-- Plata-Life migration 0006
-- Enforce tenant isolation in PostgreSQL using a NOBYPASSRLS runtime role.
-- Application queries set these transaction-local settings through withRlsScope().
-- Webhook processing uses withServiceRlsScope() after Svix signature verification.

DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'app_users','app_subscriptions','billing_webhook_events',
    'financial_accounts','financial_transactions','transaction_categories',
    'budgets','financial_goals','exercises','workout_routines',
    'routine_exercises','workout_sessions','workout_session_exercises',
    'recurring_payments'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', table_name);
  END LOOP;
END $$;

DROP POLICY IF EXISTS app_users_scope ON public.app_users;
CREATE POLICY app_users_scope ON public.app_users
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR auth_subject = NULLIF(current_setting('app.plata_life_auth_subject', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR auth_subject = NULLIF(current_setting('app.plata_life_auth_subject', true), '')
  );

DROP POLICY IF EXISTS app_subscriptions_scope ON public.app_subscriptions;
CREATE POLICY app_subscriptions_scope ON public.app_subscriptions
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS billing_webhook_events_service_only ON public.billing_webhook_events;
CREATE POLICY billing_webhook_events_service_only ON public.billing_webhook_events
  FOR ALL
  USING (current_setting('app.plata_life_service_role', true) = 'true')
  WITH CHECK (current_setting('app.plata_life_service_role', true) = 'true');

DROP POLICY IF EXISTS financial_accounts_scope ON public.financial_accounts;
CREATE POLICY financial_accounts_scope ON public.financial_accounts
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS financial_transactions_scope ON public.financial_transactions;
CREATE POLICY financial_transactions_scope ON public.financial_transactions
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS budgets_scope ON public.budgets;
CREATE POLICY budgets_scope ON public.budgets
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS financial_goals_scope ON public.financial_goals;
CREATE POLICY financial_goals_scope ON public.financial_goals
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS transaction_categories_scope ON public.transaction_categories;
CREATE POLICY transaction_categories_scope ON public.transaction_categories
  FOR SELECT
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id IS NULL
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );
CREATE POLICY transaction_categories_insert_own ON public.transaction_categories
  FOR INSERT
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );
CREATE POLICY transaction_categories_update_own ON public.transaction_categories
  FOR UPDATE
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );
CREATE POLICY transaction_categories_delete_own ON public.transaction_categories
  FOR DELETE
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS exercises_public_read ON public.exercises;
CREATE POLICY exercises_public_read ON public.exercises
  FOR SELECT
  USING (
    is_public = true
    OR current_setting('app.plata_life_service_role', true) = 'true'
  );
DROP POLICY IF EXISTS exercises_service_write ON public.exercises;
CREATE POLICY exercises_service_write ON public.exercises
  FOR ALL
  USING (current_setting('app.plata_life_service_role', true) = 'true')
  WITH CHECK (current_setting('app.plata_life_service_role', true) = 'true');

DROP POLICY IF EXISTS workout_routines_scope ON public.workout_routines;
CREATE POLICY workout_routines_scope ON public.workout_routines
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS routine_exercises_scope ON public.routine_exercises;
CREATE POLICY routine_exercises_scope ON public.routine_exercises
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM public.workout_routines r
      WHERE r.id = routine_exercises.routine_id
        AND r.user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
    )
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM public.workout_routines r
      WHERE r.id = routine_exercises.routine_id
        AND r.user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
    )
  );

DROP POLICY IF EXISTS workout_sessions_scope ON public.workout_sessions;
CREATE POLICY workout_sessions_scope ON public.workout_sessions
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );

DROP POLICY IF EXISTS workout_session_exercises_scope ON public.workout_session_exercises;
CREATE POLICY workout_session_exercises_scope ON public.workout_session_exercises
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM public.workout_sessions s
      WHERE s.id = workout_session_exercises.session_id
        AND s.user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
    )
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR EXISTS (
      SELECT 1 FROM public.workout_sessions s
      WHERE s.id = workout_session_exercises.session_id
        AND s.user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
    )
  );

DROP POLICY IF EXISTS recurring_payments_scope ON public.recurring_payments;
CREATE POLICY recurring_payments_scope ON public.recurring_payments
  FOR ALL
  USING (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  )
  WITH CHECK (
    current_setting('app.plata_life_service_role', true) = 'true'
    OR user_id::text = NULLIF(current_setting('app.plata_life_user_id', true), '')
  );
