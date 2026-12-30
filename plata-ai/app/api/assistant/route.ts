import { NextRequest, NextResponse } from "next/server";
import { authenticatedUser, unauthorized } from "@/lib/db/auth";
import { getAppUserContext, isValidIsoDate } from "@/lib/db/user";
import { getBillingSummary } from "@/lib/billing/entitlements";
import { addAiTokenUsage, getAiUsage, refundAiUsage, reserveAiUsage } from "@/lib/ai/usage";
import { generateGeminiJson } from "@/lib/ai/gemini";

export const runtime = "nodejs";
const expenseCategories = ["Comida", "Transporte", "Vivienda", "Salud", "Fitness", "Compras", "Servicios", "Otros"];
const incomeCategories = ["Ingreso", "Salario", "Trabajo", "Ventas", "Otros"];
type Suggestion = { kind: "none" | "expense" | "income"; amount: number; category: string; note: string; occurred_on: string };
type AssistantResult = { answer: string; suggestion: Suggestion };

export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    return NextResponse.json({ usage: await getAiUsage(sql, appUserId, billing.plan, "assistant") });
  } catch (error) {
    console.error("assistant usage failed", error);
    return NextResponse.json({ error: "No se pudo consultar el límite del asistente." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  let reserved = false;
  let sqlClient: Awaited<ReturnType<typeof getAppUserContext>>["sql"] | null = null;
  let appUserId = "";
  try {
    const body = await request.json() as { message?: unknown; history?: unknown };
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 1200) : "";
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    if (!message) return NextResponse.json({ error: "Escribe una pregunta para el asistente." }, { status: 400 });
    const safeHistory = history.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const entry = item as { role?: unknown; content?: unknown };
      if ((entry.role !== "user" && entry.role !== "assistant") || typeof entry.content !== "string") return [];
      return [{ role: entry.role, content: entry.content.slice(0, 700) }];
    });

    const context = await getAppUserContext(user);
    sqlClient = context.sql;
    appUserId = context.appUserId;
    const billing = await getBillingSummary(context.sql, context.appUserId);
    const usage = await reserveAiUsage(context.sql, context.appUserId, billing.plan, "assistant");
    if (!usage.allowed) return NextResponse.json({ error: "Has alcanzado tu límite mensual de consultas del asistente.", usage }, { status: 429 });
    reserved = true;

    const [summaryRows, categoryRows, recentRows] = await Promise.all([
      context.sql`
        SELECT
          COALESCE(SUM(amount) FILTER (WHERE transaction_type = 'income'), 0)::text AS income,
          COALESCE(SUM(amount) FILTER (WHERE transaction_type = 'expense'), 0)::text AS expense
        FROM public.financial_transactions
        WHERE user_id = ${context.appUserId} AND transfer_group_id IS NULL
          AND transaction_date >= date_trunc('month', now() AT TIME ZONE 'America/Guatemala')::date
          AND transaction_date < (date_trunc('month', now() AT TIME ZONE 'America/Guatemala') + interval '1 month')::date
      `,
      context.sql`
        SELECT COALESCE(c.name, 'Otros') AS category, SUM(t.amount)::text AS total
        FROM public.financial_transactions t
        LEFT JOIN public.transaction_categories c ON c.id = t.category_id
        WHERE t.user_id = ${context.appUserId} AND t.transaction_type = 'expense'
          AND t.transfer_group_id IS NULL
          AND t.transaction_date >= date_trunc('month', now() AT TIME ZONE 'America/Guatemala')::date
          AND t.transaction_date < (date_trunc('month', now() AT TIME ZONE 'America/Guatemala') + interval '1 month')::date
        GROUP BY COALESCE(c.name, 'Otros') ORDER BY SUM(t.amount) DESC LIMIT 8
      `,
      context.sql`
        SELECT t.transaction_type AS kind, t.amount::text AS amount, COALESCE(c.name, 'Otros') AS category,
               t.description AS note, t.transaction_date::text AS occurred_on
        FROM public.financial_transactions t
        LEFT JOIN public.transaction_categories c ON c.id = t.category_id
        WHERE t.user_id = ${context.appUserId} AND t.transfer_group_id IS NULL
        ORDER BY t.transaction_date DESC, t.created_at DESC LIMIT 8
      `,
    ]);

    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Guatemala" }).format(new Date());
    const prompt = [
      "Eres Plata, asistente de finanzas personales de Plata-Life. Responde siempre en español claro, amable y preciso.",
      "Solo puedes usar los datos financieros incluidos abajo. No inventes saldos, movimientos, ingresos, fechas ni consejos fiscales.",
      "Puedes explicar gastos, tendencias, presupuesto y hábitos. No afirmes haber transferido dinero, pagado facturas, conectado bancos ni modificado la cuenta.",
      "Si el usuario pide crear un ingreso o gasto y da datos suficientes, propone un movimiento en suggestion. Nunca lo guardes: la aplicación pedirá confirmación por separado.",
      "Si no solicita claramente registrar un movimiento, suggestion.kind debe ser none, amount 0, category Otros, note vacío y occurred_on la fecha de hoy.",
      "Usa solo las categorías permitidas. Para movimientos nuevos usa moneda GTQ. Si faltan monto o fecha, pregunta en answer y no prepares movimiento.",
      "Fecha actual Guatemala: " + today,
      "Datos financieros del usuario autenticado (GTQ): " + JSON.stringify({
        monthIncome: summaryRows[0]?.income ?? "0",
        monthExpense: summaryRows[0]?.expense ?? "0",
        expenseByCategory: categoryRows,
        recentMovements: recentRows,
      }),
      "Historial reciente: " + JSON.stringify(safeHistory),
      "Mensaje actual: " + message,
    ].join("\n\n");

    const result = await generateGeminiJson<AssistantResult>({
      prompt,
      schema: {
        type: "OBJECT",
        properties: {
          answer: { type: "STRING" },
          suggestion: { type: "OBJECT", properties: {
            kind: { type: "STRING", enum: ["none", "expense", "income"] },
            amount: { type: "NUMBER" },
            category: { type: "STRING" },
            note: { type: "STRING" },
            occurred_on: { type: "STRING" },
          }, required: ["kind", "amount", "category", "note", "occurred_on"] },
        },
        required: ["answer", "suggestion"],
      },
    });
    await addAiTokenUsage(context.sql, context.appUserId, "assistant", result.inputTokens, result.outputTokens);
    const suggestion = result.data.suggestion;
    const allowed = suggestion?.kind === "expense" ? expenseCategories : incomeCategories;
    const validSuggestion = suggestion && (suggestion.kind === "expense" || suggestion.kind === "income")
      && Number.isFinite(Number(suggestion.amount)) && Number(suggestion.amount) > 0
      && Number(suggestion.amount) <= 100000000 && allowed.includes(suggestion.category)
      && isValidIsoDate(suggestion.occurred_on);
    return NextResponse.json({
      answer: String(result.data.answer ?? "").slice(0, 2400),
      suggestion: validSuggestion ? { ...suggestion, amount: Number(suggestion.amount), note: String(suggestion.note ?? "").slice(0, 160) } : null,
      usage: await getAiUsage(context.sql, context.appUserId, billing.plan, "assistant"),
    });
  } catch (error) {
    if (reserved && sqlClient && appUserId) await refundAiUsage(sqlClient, appUserId, "assistant").catch(() => undefined);
    const message = error instanceof Error ? error.message : "";
    if (message === "GEMINI_NOT_CONFIGURED") return NextResponse.json({ error: "El asistente todavía no está configurado." }, { status: 503 });
    if (message === "GEMINI_PAID_TIER_REQUIRED") return NextResponse.json({ error: "El asistente está bloqueado hasta confirmar Gemini Paid Tier para proteger tus datos financieros." }, { status: 503 });
    if (message === "GEMINI_RATE_LIMIT") return NextResponse.json({ error: "El servicio de IA está ocupado. Inténtalo de nuevo más tarde." }, { status: 429 });
    console.error("assistant request failed", error);
    return NextResponse.json({ error: "No se pudo completar la consulta. Inténtalo de nuevo." }, { status: 502 });
  }
}
