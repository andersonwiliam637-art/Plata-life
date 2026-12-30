import { NextRequest, NextResponse } from "next/server";
import { authenticatedUser, unauthorized } from "@/lib/db/auth";
import { getAppUserContext, isValidIsoDate } from "@/lib/db/user";
import { getBillingSummary } from "@/lib/billing/entitlements";
import { addAiTokenUsage, getAiUsage, refundAiUsage, reserveAiUsage } from "@/lib/ai/usage";
import { generateGeminiJson } from "@/lib/ai/gemini";

export const runtime = "nodejs";
const categories = ["Comida", "Transporte", "Vivienda", "Salud", "Fitness", "Compras", "Servicios", "Otros"] as const;
type ReceiptResult = { merchant: string; total: number; currency: string; date: string; category: string; notes: string };
function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message === "GEMINI_NOT_CONFIGURED") return NextResponse.json({ error: "El escáner todavía no está configurado." }, { status: 503 });
  if (message === "GEMINI_PAID_TIER_REQUIRED") return NextResponse.json({ error: "El escáner está bloqueado hasta confirmar Gemini Paid Tier para proteger la información financiera." }, { status: 503 });
  if (message === "GEMINI_RATE_LIMIT") return NextResponse.json({ error: "El servicio de IA está ocupado. Inténtalo de nuevo más tarde." }, { status: 429 });
  return NextResponse.json({ error: "No se pudo leer el comprobante. Prueba con una foto más clara." }, { status: 502 });
}
export async function GET() {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  try {
    const { sql, appUserId } = await getAppUserContext(user);
    const billing = await getBillingSummary(sql, appUserId);
    return NextResponse.json({ usage: await getAiUsage(sql, appUserId, billing.plan, "receipt_scan") });
  } catch (error) {
    console.error("receipt scan usage failed", error);
    return NextResponse.json({ error: "No se pudo consultar el límite de escaneos." }, { status: 503 });
  }
}
export async function POST(request: NextRequest) {
  const user = await authenticatedUser();
  if (!user) return unauthorized();
  let reserved = false;
  let sqlClient: Awaited<ReturnType<typeof getAppUserContext>>["sql"] | null = null;
  let appUserId = "";
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (form.get("consent") !== "true") return NextResponse.json({ error: "Debes autorizar el envío temporal de la imagen a Google Gemini para leerla." }, { status: 400 });
    if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return NextResponse.json({ error: "Adjunta una imagen JPG, PNG o WEBP." }, { status: 400 });
    if (file.size <= 0 || file.size > 3_000_000) return NextResponse.json({ error: "La imagen debe pesar menos de 3 MB." }, { status: 413 });
    const requestedAccountId = String(form.get("account_id") ?? "").trim();
    if (requestedAccountId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedAccountId)) return NextResponse.json({ error: "La cuenta seleccionada no es válida." }, { status: 400 });

    const context = await getAppUserContext(user);
    sqlClient = context.sql;
    appUserId = context.appUserId;
    const billing = await getBillingSummary(context.sql, context.appUserId);
    const usage = await reserveAiUsage(context.sql, context.appUserId, billing.plan, "receipt_scan");
    if (!usage.allowed) return NextResponse.json({ error: "Has alcanzado tu límite mensual de escaneos.", usage }, { status: 429 });
    reserved = true;

    if (requestedAccountId) {
      const account = await context.sql`SELECT id FROM public.financial_accounts WHERE id = ${requestedAccountId} AND user_id = ${context.appUserId} AND is_archived = false LIMIT 1`;
      if (!account[0]) {
        await refundAiUsage(context.sql, context.appUserId, "receipt_scan");
        reserved = false;
        return NextResponse.json({ error: "La cuenta seleccionada no está disponible." }, { status: 400 });
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await generateGeminiJson<ReceiptResult>({
      prompt: "Lee esta factura o recibo. Extrae el total FINAL pagado, el comercio, fecha de emisión y una categoría de gasto. No inventes datos. Si no es legible usa total 0, fecha vacía, moneda UNKNOWN y categoría Otros. La fecha debe ser YYYY-MM-DD. La moneda debe ser GTQ, USD o UNKNOWN. Devuelve solo JSON.",
      image: { mimeType: file.type, base64: buffer.toString("base64") },
      schema: { type: "OBJECT", properties: {
        merchant: { type: "STRING" }, total: { type: "NUMBER" }, currency: { type: "STRING", enum: ["GTQ", "USD", "UNKNOWN"] },
        date: { type: "STRING" }, category: { type: "STRING", enum: [...categories] }, notes: { type: "STRING" },
      }, required: ["merchant", "total", "currency", "date", "category", "notes"] },
    });
    await addAiTokenUsage(context.sql, context.appUserId, "receipt_scan", result.inputTokens, result.outputTokens);
    const extracted = result.data;
    const amount = Number(extracted.total);
    const date = String(extracted.date ?? "");
    const category = categories.includes(extracted.category as typeof categories[number]) ? extracted.category : "Otros";
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000 || !isValidIsoDate(date)) {
      return NextResponse.json({ error: "No pudimos identificar con seguridad el total o la fecha. Revisa el comprobante o ingresa el gasto manualmente.", usage: await getAiUsage(context.sql, context.appUserId, billing.plan, "receipt_scan") }, { status: 422 });
    }
    const duplicate = await context.sql`
      SELECT id FROM public.financial_transactions
      WHERE user_id = ${context.appUserId} AND transaction_type = 'expense'
        AND amount = ${amount.toFixed(2)} AND transaction_date = ${date} AND transfer_group_id IS NULL
      LIMIT 1
    `;
    return NextResponse.json({
      draft: { merchant: String(extracted.merchant ?? "Comercio").slice(0, 120), amount: amount.toFixed(2), currency: String(extracted.currency ?? "UNKNOWN"), date, category, note: String(extracted.notes ?? "").slice(0, 140), account_id: requestedAccountId || null },
      possibleDuplicate: duplicate.length > 0,
      usage: await getAiUsage(context.sql, context.appUserId, billing.plan, "receipt_scan"),
    });
  } catch (error) {
    if (reserved && sqlClient && appUserId) await refundAiUsage(sqlClient, appUserId, "receipt_scan").catch(() => undefined);
    console.error("receipt scan failed", error);
    return errorResponse(error);
  }
}
