import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext, getOrCreateCategory, isValidIsoDate } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const frequencies = new Set(['weekly', 'biweekly', 'monthly', 'yearly']);
const expenseCategories = new Set(['Comida', 'Transporte', 'Vivienda', 'Salud', 'Fitness', 'Compras', 'Servicios', 'Otros']);
const incomeCategories = new Set(['Ingreso', 'Salario', 'Trabajo', 'Ventas', 'Otros']);

export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const items = await sql`
      SELECT r.id, r.description, r.transaction_type, r.amount::text AS amount,
        r.currency, r.frequency, r.next_due_on::text AS next_due_on,
        r.reminder_days, r.account_id, a.name AS account_name,
        COALESCE(c.name, 'Otros') AS category,
        (r.next_due_on - (now() AT TIME ZONE 'America/Guatemala')::date)::int AS days_until
      FROM recurring_payments r
      INNER JOIN financial_accounts a ON a.id = r.account_id AND a.user_id = r.user_id
      LEFT JOIN transaction_categories c ON c.id = r.category_id
      WHERE r.user_id = ${appUserId} AND r.is_active = true
      ORDER BY r.next_due_on ASC, r.created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({ items });
  } catch (error) {
    console.error('recurring GET failed', error);
    return NextResponse.json({ error: 'No se pudieron cargar los pagos programados.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });

  const input = body as Record<string, unknown>;
  const description = String(input.description ?? '').trim().slice(0, 120);
  const type = String(input.transaction_type ?? 'expense');
  const amount = Number(input.amount);
  const frequency = String(input.frequency ?? 'monthly');
  const nextDueOn = String(input.next_due_on ?? '');
  const accountId = String(input.account_id ?? '');
  const category = String(input.category ?? '').trim();
  const reminderDays = Number(input.reminder_days ?? 3);
  const allowedCategories = type === 'income' ? incomeCategories : expenseCategories;

  if (description.length < 2 || (type !== 'income' && type !== 'expense') ||
      !Number.isFinite(amount) || amount <= 0 || amount > 100000000 ||
      !frequencies.has(frequency) || !isValidIsoDate(nextDueOn) ||
      !uuidPattern.test(accountId) || !Number.isInteger(reminderDays) || reminderDays < 0 || reminderDays > 30 ||
      (category && !allowedCategories.has(category))) {
    return NextResponse.json({ error: 'Revisa el nombre, tipo, monto, frecuencia, cuenta y fecha.' }, { status: 400 });
  }

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const account = await sql`
      SELECT id, name, currency, is_archived FROM financial_accounts
      WHERE id = ${accountId} AND user_id = ${appUserId} LIMIT 1
    `;
    if (!account[0] || account[0].is_archived) {
      return NextResponse.json({ error: 'La cuenta seleccionada no está disponible.' }, { status: 400 });
    }
    if (account[0].currency !== 'GTQ') {
      return NextResponse.json({ error: 'Por ahora los recordatorios están disponibles únicamente en GTQ.' }, { status: 400 });
    }
    const categoryId = category ? await getOrCreateCategory(sql, appUserId, category, type) : null;
    const rows = await sql`
      INSERT INTO recurring_payments
        (user_id, account_id, category_id, transaction_type, amount, currency,
         description, frequency, next_due_on, reminder_days)
      VALUES
        (${appUserId}, ${accountId}, ${categoryId}, ${type}, ${amount.toFixed(2)},
         'GTQ', ${description}, ${frequency}, ${nextDueOn}, ${reminderDays})
      RETURNING id, description, transaction_type, amount::text AS amount,
        currency, frequency, next_due_on::text AS next_due_on,
        reminder_days, account_id
    `;
    return NextResponse.json({ item: { ...rows[0], account_name: account[0].name, category: category || 'Otros', days_until: null } }, { status: 201 });
  } catch (error) {
    console.error('recurring POST failed', error);
    return NextResponse.json({ error: 'No se pudo crear el recordatorio.' }, { status: 503 });
  }
}
