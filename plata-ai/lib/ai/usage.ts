import type { getSql } from "@/lib/db/neon";
import type { PlanCode } from "@/lib/billing/plans";

type SqlClient = ReturnType<typeof getSql>;
export type AiFeature = "receipt_scan" | "assistant";
const LIMITS: Record<PlanCode, Record<AiFeature, number>> = {
  free: { receipt_scan: 10, assistant: 30 },
  pro: { receipt_scan: 40, assistant: 150 },
  premium: { receipt_scan: 100, assistant: 500 },
};
export function getMonthlyAiLimit(plan: PlanCode, feature: AiFeature): number { return LIMITS[plan][feature]; }
export function getGuatemalaMonthStart(): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guatemala", year: "numeric", month: "2-digit" }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "2026";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  return `${year}-${month}-01`;
}
export async function getAiUsage(sql: SqlClient, userId: string, plan: PlanCode, feature: AiFeature) {
  const period = getGuatemalaMonthStart();
  const limit = getMonthlyAiLimit(plan, feature);
  const rows = await sql`SELECT used_count FROM public.ai_monthly_usage WHERE user_id = ${userId} AND feature = ${feature} AND period_start = ${period} LIMIT 1`;
  const used = Number(rows[0]?.used_count ?? 0);
  return { used, limit, remaining: Math.max(0, limit - used), periodStart: period };
}
export async function reserveAiUsage(sql: SqlClient, userId: string, plan: PlanCode, feature: AiFeature) {
  const period = getGuatemalaMonthStart();
  const limit = getMonthlyAiLimit(plan, feature);
  const rows = await sql`
    INSERT INTO public.ai_monthly_usage (user_id, feature, period_start, used_count, usage_limit)
    VALUES (${userId}, ${feature}, ${period}, 1, ${limit})
    ON CONFLICT (user_id, feature, period_start)
    DO UPDATE SET used_count = public.ai_monthly_usage.used_count + 1, usage_limit = EXCLUDED.usage_limit, updated_at = now()
    WHERE public.ai_monthly_usage.used_count < EXCLUDED.usage_limit
    RETURNING used_count, usage_limit
  `;
  if (!rows[0]) return { allowed: false, used: limit, limit, remaining: 0 };
  const used = Number(rows[0].used_count);
  return { allowed: true, used, limit, remaining: Math.max(0, limit - used) };
}
export async function refundAiUsage(sql: SqlClient, userId: string, feature: AiFeature) {
  const period = getGuatemalaMonthStart();
  await sql`UPDATE public.ai_monthly_usage SET used_count = GREATEST(used_count - 1, 0), updated_at = now() WHERE user_id = ${userId} AND feature = ${feature} AND period_start = ${period}`;
}
export async function addAiTokenUsage(sql: SqlClient, userId: string, feature: AiFeature, inputTokens: number, outputTokens: number) {
  const period = getGuatemalaMonthStart();
  await sql`UPDATE public.ai_monthly_usage SET input_tokens = input_tokens + ${inputTokens}, output_tokens = output_tokens + ${outputTokens}, updated_at = now() WHERE user_id = ${userId} AND feature = ${feature} AND period_start = ${period}`;
}
