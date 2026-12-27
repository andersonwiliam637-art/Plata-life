import { NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';
import { getBillingSummary } from '@/lib/billing/entitlements';
import { PLAN_CATALOG } from '@/lib/billing/plans';
export const runtime = 'nodejs';
export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    return NextResponse.json({ ...billing, planName: PLAN_CATALOG[billing.plan].name, monthlyPriceGTQ: PLAN_CATALOG[billing.plan].monthlyPriceGTQ }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('billing GET failed', error);
    return NextResponse.json({ error: 'No se pudo consultar tu plan.' }, { status: 503 });
  }
}
