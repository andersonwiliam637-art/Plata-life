import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

type Context = { params: Promise<{ id: string }> };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function DELETE(_request: NextRequest, context: Context) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  const { id } = await context.params;
  if (!uuidPattern.test(id)) return NextResponse.json({ error: 'Transferencia no válida.' }, { status: 400 });

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const rows = await sql`
      DELETE FROM financial_transactions
      WHERE transfer_group_id = ${id} AND user_id = ${appUserId}
      RETURNING id
    `;
    if (rows.length === 0) return NextResponse.json({ error: 'Transferencia no encontrada.' }, { status: 404 });
    return NextResponse.json({ deleted: true, ledger_entries: rows.length });
  } catch (error) {
    console.error('transfers DELETE failed', error);
    return NextResponse.json({ error: 'No se pudo eliminar la transferencia.' }, { status: 503 });
  }
}
