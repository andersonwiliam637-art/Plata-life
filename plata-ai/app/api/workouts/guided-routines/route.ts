import { NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';
import { getBillingSummary } from '@/lib/billing/entitlements';
import { GUIDED_ROUTINES } from '@/lib/workouts/guided-routines';

export const runtime = 'nodejs';

export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    const routines = billing.plan === 'free' ? GUIDED_ROUTINES.slice(0, 2) : GUIDED_ROUTINES;
    return NextResponse.json({ plan: billing.plan, routines }, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (error) {
    console.error('guided routines GET failed', error);
    return NextResponse.json({ error: 'No se pudo cargar la biblioteca de rutinas.' }, { status: 503 });
  }
}
