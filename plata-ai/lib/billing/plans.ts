export type PlanCode = 'free' | 'pro' | 'premium';
export const PLAN_CATALOG = {
  free: { code: 'free' as const, name: 'Plata-Life Free', monthlyPriceGTQ: 0, amountInCents: 0, actionIndicator: null, checkoutUrl: null },
  pro: { code: 'pro' as const, name: 'Plata-Life Pro', monthlyPriceGTQ: 39, amountInCents: 3900, actionIndicator: 'ACT_7YGC1V2L', checkoutUrl: 'https://app.recurrente.com/s/willy-salan/plata-life-pro' },
  premium: { code: 'premium' as const, name: 'Plata-Life Premium', monthlyPriceGTQ: 69, amountInCents: 6900, actionIndicator: 'ACT_OXLWQ49G', checkoutUrl: 'https://app.recurrente.com/s/willy-salan/plata-life-bussines' },
} as const;
export type PaidPlanCode = Exclude<PlanCode, 'free'>;
function walk(value: unknown, visit: (key: string, value: unknown) => void): void {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { for (const item of value) walk(item, visit); return; }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) { visit(key, nested); walk(nested, visit); }
}
export function resolveRecurrentePlan(payload: unknown): PaidPlanCode | null {
  let indicator: PaidPlanCode | null = null;
  walk(payload, (_key, value) => {
    if (value === PLAN_CATALOG.pro.actionIndicator) indicator = 'pro';
    if (value === PLAN_CATALOG.premium.actionIndicator) indicator = 'premium';
  });
  if (indicator) return indicator;
  let gtq = false;
  const amounts: number[] = [];
  walk(payload, (key, value) => {
    if (key.toLowerCase() === 'currency' && value === 'GTQ') gtq = true;
    if (key.toLowerCase() === 'amount_in_cents' && Number.isInteger(Number(value))) amounts.push(Number(value));
  });
  const unique = [...new Set(amounts)];
  if (!gtq || unique.length !== 1) return null;
  if (unique[0] === 3900) return 'pro';
  if (unique[0] === 6900) return 'premium';
  return null;
}
