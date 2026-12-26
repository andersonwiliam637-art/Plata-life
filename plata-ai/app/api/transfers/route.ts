import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { getAppUserContext, isValidIsoDate } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const transfers = await sql`
      SELECT
        outgoing.transfer_group_id AS id,
        outgoing.amount::text AS amount,
        outgoing.transaction_date::text AS occurred_on,
        outgoing.description AS note,
        outgoing.account_id AS from_account_id,
        source.name AS from_account,
        incoming.account_id AS to_account_id,
        destination.name AS to_account
      FROM financial_transactions outgoing
      INNER JOIN financial_transactions incoming
        ON incoming.transfer_group_id = outgoing.transfer_group_id
        AND incoming.user_id = outgoing.user_id
        AND incoming.transaction_type = 'income'
      INNER JOIN financial_accounts source
        ON source.id = outgoing.account_id AND source.user_id = outgoing.user_id
      INNER JOIN financial_accounts destination
        ON destination.id = incoming.account_id AND destination.user_id = incoming.user_id
      WHERE outgoing.user_id = ${appUserId}
        AND outgoing.transfer_group_id IS NOT NULL
        AND outgoing.transaction_type = 'expense'
      ORDER BY outgoing.transaction_date DESC, outgoing.created_at DESC
      LIMIT 30
    `;
    return NextResponse.json({ transfers });
  } catch (error) {
    console.error('transfers GET failed', error);
    return NextResponse.json({ error: 'No se pudieron cargar las transferencias.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const fromAccountId = String(input.from_account_id ?? '');
  const toAccountId = String(input.to_account_id ?? '');
  const amount = Number(input.amount);
  const note = String(input.note ?? '').trim().slice(0, 160);
  const date = String(input.occurred_on ?? '');

  if (!uuidPattern.test(fromAccountId) || !uuidPattern.test(toAccountId) ||
      fromAccountId === toAccountId || !Number.isFinite(amount) ||
      amount <= 0 || amount > 100000000 || !isValidIsoDate(date)) {
    return NextResponse.json({ error: 'Selecciona dos cuentas distintas e introduce un monto y una fecha válidos.' }, { status: 400 });
  }

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const accounts = await sql`
      SELECT
        a.id, a.name, a.currency, a.is_archived, a.account_type,
        (
          a.opening_balance + COALESCE(SUM(
            CASE
              WHEN a.account_type = 'credit' AND t.transaction_type = 'expense' THEN t.amount
              WHEN a.account_type = 'credit' AND t.transaction_type = 'income' THEN -t.amount
              WHEN a.account_type <> 'credit' AND t.transaction_type = 'income' THEN t.amount
              WHEN a.account_type <> 'credit' AND t.transaction_type = 'expense' THEN -t.amount
              ELSE 0
            END
          ), 0)
        )::text AS current_balance
      FROM financial_accounts a
      LEFT JOIN financial_transactions t
        ON t.account_id = a.id AND t.user_id = a.user_id
      WHERE a.user_id = ${appUserId}
        AND a.id IN (${fromAccountId}::uuid, ${toAccountId}::uuid)
      GROUP BY a.id
    `;
    if (accounts.length !== 2 || accounts.some(account => account.is_archived)) {
      return NextResponse.json({ error: 'Una de las cuentas no está disponible.' }, { status: 400 });
    }
    if (accounts.some(account => account.currency !== 'GTQ')) {
      return NextResponse.json({ error: 'Por ahora las transferencias internas están disponibles únicamente en quetzales (GTQ).' }, { status: 400 });
    }
    const sourceAccount = accounts.find(account => account.id === fromAccountId);
    if (!sourceAccount || sourceAccount.account_type === 'credit') {
      return NextResponse.json({ error: 'No se permiten transferencias desde cuentas de crédito. Utiliza una cuenta con fondos disponibles.' }, { status: 400 });
    }
    if (amount > Number(sourceAccount.current_balance)) {
      return NextResponse.json({ error: 'El saldo disponible de la cuenta de origen es insuficiente.' }, { status: 409 });
    }

    const transferGroupId = randomUUID();
    const rows = await sql`
      INSERT INTO financial_transactions
        (user_id, account_id, transaction_type, amount, currency, description, transaction_date, transfer_group_id)
      VALUES
        (${appUserId}, ${fromAccountId}, 'expense', ${amount.toFixed(2)}, 'GTQ',
          ${note || 'Transferencia interna'}, ${date}, ${transferGroupId}),
        (${appUserId}, ${toAccountId}, 'income', ${amount.toFixed(2)}, 'GTQ',
          ${note || 'Transferencia interna'}, ${date}, ${transferGroupId})
      RETURNING id
    `;

    return NextResponse.json({
      transfer: {
        id: transferGroupId,
        amount: amount.toFixed(2),
        occurred_on: date,
        note: note || null,
        from_account_id: fromAccountId,
        from_account: accounts.find(account => account.id === fromAccountId)?.name,
        to_account_id: toAccountId,
        to_account: accounts.find(account => account.id === toAccountId)?.name,
        ledger_entries: rows.length,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('transfers POST failed', error);
    return NextResponse.json({ error: 'No se pudo registrar la transferencia interna.' }, { status: 503 });
  }
}
