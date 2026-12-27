import type { getSql } from '@/lib/db/neon';
import type { PlanCode } from '@/lib/billing/plans';
type SqlClient = ReturnType<typeof getSql>;
export type BillingSummary = { plan: PlanCode; status: string; amountInCents: number; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean };
export async function getBillingSummary(sql: SqlClient, appUserId: string): Promise<BillingSummary> {
  const rows = await sql`
    SELECT plan_code, status, amount_in_cents, current_period_end, cancel_at_period_end
    FROM public.app_subscriptions
    WHERE user_id = ${appUserId}
      AND (status = 'active' OR (status = 'canceled' AND cancel_at_period_end = true AND current_period_end > now()))
    ORDER BY CASE plan_code WHEN 'premium' THEN 2 WHEN 'pro' THEN 1 ELSE 0 END DESC, updated_at DESC
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return { plan: 'free', status: 'free', amountInCents: 0, currentPeriodEnd: null, cancelAtPeriodEnd: false };
  return {
    plan: row.plan_code === 'premium' ? 'premium' : 'pro',
    status: String(row.status),
    amountInCents: Number(row.amount_in_cents ?? 0),
    currentPeriodEnd: row.current_period_end ? new Date(row.current_period_end).toISOString() : null,
    cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
  };
}
