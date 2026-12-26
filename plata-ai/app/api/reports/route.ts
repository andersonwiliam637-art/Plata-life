import { NextRequest, NextResponse } from 'next/server';
import { getAppUserContext } from '@/lib/db/user';
import { authenticatedUser, unauthorized } from '@/lib/db/auth';

const allowedMonths = new Set([3, 6, 12]);

export async function GET(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();

  const requested = Number(request.nextUrl.searchParams.get('months') ?? 6);
  const months = allowedMonths.has(requested) ? requested : 6;

  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const monthly = await sql`
      WITH month_series AS (
        SELECT generate_series(
          date_trunc('month', now() AT TIME ZONE 'America/Guatemala') - ((${months} - 1) * interval '1 month'),
          date_trunc('month', now() AT TIME ZONE 'America/Guatemala'),
          interval '1 month'
        )::date AS month_start
      )
      SELECT
        to_char(m.month_start, 'YYYY-MM') AS month_key,
        to_char(m.month_start, 'Mon YY') AS label,
        COALESCE(SUM(t.amount) FILTER (WHERE t.transaction_type = 'income'), 0)::text AS income,
        COALESCE(SUM(t.amount) FILTER (WHERE t.transaction_type = 'expense'), 0)::text AS expense
      FROM month_series m
      LEFT JOIN financial_transactions t
        ON t.user_id = ${appUserId}
        AND t.transfer_group_id IS NULL
        AND t.transaction_date >= m.month_start
        AND t.transaction_date < (m.month_start + interval '1 month')::date
      GROUP BY m.month_start
      ORDER BY m.month_start
    `;

    const categories = await sql`
      SELECT
        COALESCE(c.name, 'Otros') AS category,
        SUM(t.amount)::text AS amount,
        COUNT(*)::int AS transaction_count
      FROM financial_transactions t
      LEFT JOIN transaction_categories c ON c.id = t.category_id
      WHERE t.user_id = ${appUserId}
        AND t.transaction_type = 'expense'
        AND t.transfer_group_id IS NULL
        AND t.transaction_date >= (
          date_trunc('month', now() AT TIME ZONE 'America/Guatemala')
          - ((${months} - 1) * interval '1 month')
        )::date
      GROUP BY COALESCE(c.name, 'Otros')
      ORDER BY SUM(t.amount) DESC
      LIMIT 8
    `;

    const totals = monthly.reduce((acc, row) => ({
      income: acc.income + Number(row.income),
      expense: acc.expense + Number(row.expense),
    }), { income: 0, expense: 0 });

    const net = totals.income - totals.expense;
    const savingsRate = totals.income > 0 ? (net / totals.income) * 100 : 0;

    return NextResponse.json({
      months,
      monthly,
      categories,
      summary: {
        income: totals.income.toFixed(2),
        expense: totals.expense.toFixed(2),
        net: net.toFixed(2),
        savings_rate: Number(savingsRate.toFixed(1)),
      },
    });
  } catch (error) {
    console.error('reports GET failed', error);
    return NextResponse.json({ error: 'No se pudo generar el informe financiero.' }, { status: 503 });
  }
}
