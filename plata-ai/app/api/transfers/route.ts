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
    const transferGroupId = randomUUID();

    // HTTP transaction: lock both accounts in a stable order, then run the
    // balance query as a separate READ COMMITTED statement. The second
    // statement receives a fresh snapshot after any competing transfer
    // releases its lock, preventing stale-balance double spending.
    const [lockedAccounts, rows] = await sql.transaction([
      sql`
        SELECT id
        FROM financial_accounts
        WHERE user_id = ${appUserId}
          AND id IN (${fromAccountId}::uuid, ${toAccountId}::uuid)
          AND is_archived = false
        ORDER BY id
        FOR UPDATE
      `,
      sql`
        WITH source_balance AS (
          SELECT
            a.id,
            a.name,
            a.currency,
            a.account_type,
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
            ) AS current_balance
          FROM financial_accounts a
          LEFT JOIN financial_transactions t
            ON t.account_id = a.id AND t.user_id = a.user_id
          WHERE a.id = ${fromAccountId}
            AND a.user_id = ${appUserId}
            AND a.is_archived = false
          GROUP BY a.id
        ),
        destination AS (
          SELECT id, name, currency
          FROM financial_accounts
          WHERE id = ${toAccountId}
            AND user_id = ${appUserId}
            AND is_archived = false
        ),
        eligible AS MATERIALIZED (
          SELECT
            source.id AS source_account_id,
            source.name AS source_account,
            source.current_balance,
            destination.id AS destination_account_id,
            destination.name AS destination_account
          FROM source_balance source
          CROSS JOIN destination
          WHERE source.account_type <> 'credit'
            AND source.currency = 'GTQ'
            AND destination.currency = 'GTQ'
            AND ${amount} <= source.current_balance
        ),
        inserted AS (
          INSERT INTO financial_transactions
            (user_id, account_id, transaction_type, amount, currency,
             description, transaction_date, transfer_group_id)
          SELECT
            ${appUserId},
            CASE WHEN entry.transaction_type = 'expense'
              THEN eligible.source_account_id ELSE eligible.destination_account_id END,
            entry.transaction_type,
            ${amount.toFixed(2)},
            'GTQ',
            ${note || 'Transferencia interna'},
            ${date},
            ${transferGroupId}
          FROM eligible
          CROSS JOIN (VALUES ('expense'::text), ('income'::text)) AS entry(transaction_type)
          RETURNING id
        )
        SELECT
          eligible.source_account_id AS from_account_id,
          eligible.source_account AS from_account,
          eligible.destination_account_id AS to_account_id,
          eligible.destination_account AS to_account,
          (SELECT count(*)::int FROM inserted) AS ledger_entries
        FROM eligible
      `,
    ]);

    if (lockedAccounts.length !== 2 || !rows[0] || Number(rows[0].ledger_entries) !== 2) {
      return NextResponse.json({
        error: 'No se pudo completar la transferencia. Comprueba que ambas cuentas estén activas, sean de quetzales y que tengas saldo suficiente.',
      }, { status: 409 });
    }

    return NextResponse.json({
      transfer: {
        id: transferGroupId,
        amount: amount.toFixed(2),
        occurred_on: date,
        note: note || null,
        from_account_id: rows[0].from_account_id,
        from_account: rows[0].from_account,
        to_account_id: rows[0].to_account_id,
        to_account: rows[0].to_account,
        ledger_entries: Number(rows[0].ledger_entries),
      },
    }, { status: 201 });
  } catch (error) {
    console.error('transfers POST failed', error);
    return NextResponse.json({ error: 'No se pudo registrar la transferencia interna.' }, { status: 503 });
  }
}
