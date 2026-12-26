import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext, isValidIsoDate } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

type Context = { params: Promise<{ id: string }> };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest, context: Context) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  const { id } = await context.params;
  if (!uuidPattern.test(id)) return NextResponse.json({ error: 'Recordatorio no válido.' }, { status: 400 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'Solicitud inválida. Recarga los recordatorios e inténtalo de nuevo.' }, { status: 400 });
  }
  const expectedDueOn = body && typeof body === 'object'
    ? String((body as Record<string, unknown>).expected_due_on ?? '')
    : '';
  if (!isValidIsoDate(expectedDueOn)) {
    return NextResponse.json({ error: 'La fecha del recordatorio no es válida. Recarga la lista.' }, { status: 400 });
  }

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const rows = await sql`
      WITH scheduled AS (
        SELECT id, user_id, account_id, category_id, transaction_type,
          amount, currency, description, frequency, next_due_on
        FROM recurring_payments
        WHERE id = ${id} AND user_id = ${appUserId}
          AND is_active = true AND next_due_on = ${expectedDueOn}::date
        FOR UPDATE
      ), inserted AS (
        INSERT INTO financial_transactions
          (user_id, account_id, category_id, transaction_type, amount, currency, description, transaction_date)
        SELECT user_id, account_id, category_id, transaction_type, amount, currency,
          description, next_due_on
        FROM scheduled
        RETURNING id
      ), advanced AS (
        UPDATE recurring_payments AS r
        SET next_due_on = CASE r.frequency
            WHEN 'weekly' THEN r.next_due_on + 7
            WHEN 'biweekly' THEN r.next_due_on + 14
            WHEN 'monthly' THEN (r.next_due_on + interval '1 month')::date
            WHEN 'yearly' THEN (r.next_due_on + interval '1 year')::date
          END,
          updated_at = now()
        FROM scheduled s, inserted i
        WHERE r.id = s.id
        RETURNING r.id, r.next_due_on::text AS next_due_on
      )
      SELECT inserted.id AS transaction_id, advanced.next_due_on
      FROM inserted CROSS JOIN advanced
    `;
    if (!rows[0]) return NextResponse.json({ error: 'El pago ya fue registrado o la fecha cambió. Recarga los recordatorios.' }, { status: 404 });
    return NextResponse.json({ paid: true, transaction_id: rows[0].transaction_id, next_due_on: rows[0].next_due_on });
  } catch (error) {
    console.error('recurring pay failed', error);
    return NextResponse.json({ error: 'No se pudo registrar el pago. Inténtalo de nuevo.' }, { status: 503 });
  }
}
