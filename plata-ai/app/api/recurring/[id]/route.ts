import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

type Context = { params: Promise<{ id: string }> };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function DELETE(_request: NextRequest, context: Context) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  const { id } = await context.params;
  if (!uuidPattern.test(id)) return NextResponse.json({ error: 'Recordatorio no válido.' }, { status: 400 });
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const rows = await sql`
      UPDATE recurring_payments SET is_active = false, updated_at = now()
      WHERE id = ${id} AND user_id = ${appUserId} AND is_active = true
      RETURNING id
    `;
    if (!rows[0]) return NextResponse.json({ error: 'Recordatorio no encontrado.' }, { status: 404 });
    return NextResponse.json({ deactivated: true });
  } catch (error) {
    console.error('recurring DELETE failed', error);
    return NextResponse.json({ error: 'No se pudo desactivar el recordatorio.' }, { status: 503 });
  }
}
