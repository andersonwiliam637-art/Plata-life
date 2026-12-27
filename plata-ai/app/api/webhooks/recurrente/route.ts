import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSql, withServiceRlsScope } from '@/lib/db/neon';
import { resolveRecurrentePlan } from '@/lib/billing/plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function verifySvixSignature(rawBody: string, headers: Headers, secret: string): boolean {
  const id = headers.get('svix-id');
  const timestamp = headers.get('svix-timestamp');
  const signatureHeader = headers.get('svix-signature');
  if (!id || !timestamp || !signatureHeader) return false;
  const time = Number(timestamp);
  if (!Number.isFinite(time) || Math.abs(Date.now() / 1000 - time) > 300) return false;

  const encodedKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const key = Buffer.from(encodedKey, 'base64');
  if (!key.length) return false;
  const expected = createHmac('sha256', key).update(id + '.' + timestamp + '.' + rawBody).digest();
  const candidates = signatureHeader.split(' ').flatMap((part) => part.split(','))
    .filter((part) => part.startsWith('v1,')).map((part) => part.slice(3));
  return candidates.some((candidate) => {
    const received = Buffer.from(candidate, 'base64');
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function string(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}
function findEmail(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (const item of value) { const found = findEmail(item); if (found) return found; }
    return null;
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (['customer_email', 'email'].includes(key.toLowerCase()) && typeof nested === 'string') {
      const normalized = nested.trim().toLowerCase();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return normalized;
    }
  }
  for (const nested of Object.values(value as Record<string, unknown>)) {
    const found = findEmail(nested); if (found) return found;
  }
  return null;
}
function getSubscriptionId(payload: Record<string, unknown>, eventType: string): string | null {
  const payment = object(payload.payment);
  const paymentable = object(payment.paymentable);
  const subscription = object(payload.subscription);
  const candidates: unknown[] = [
    subscription.id,
    paymentable.type === 'Subscription' ? paymentable.id : null,
    eventType.startsWith('subscription.') ? payload.id : null,
    eventType.startsWith('subscription.') ? object(payload.data).id : null,
  ];
  for (const candidate of candidates) {
    const found = string(candidate);
    if (found) return found;
  }
  return null;
}
function statusFor(eventType: string, payload: Record<string, unknown>): string | null {
  if (eventType === 'subscription.create') return 'pending';
  if (eventType === 'intent.succeeded') return 'active';
  if (eventType === 'intent.failed') return 'past_due';
  if (eventType === 'subscription.past_due') return 'past_due';
  if (eventType === 'subscription.pause') return 'paused';
  if (eventType === 'subscription.unpause' || eventType === 'subscription.reactivate') return 'active';
  if (eventType === 'subscription.cancel' || eventType === 'subscription.canceled') return 'canceled';
  if (eventType === 'subscription.update') {
    const current = String(object(payload.subscription).status ?? payload.status ?? '').toLowerCase();
    if (['active', 'past_due', 'paused', 'unpaid', 'canceled', 'cancelled'].includes(current)) {
      return current === 'cancelled' ? 'canceled' : current;
    }
  }
  return null;
}
function safeDate(value: unknown): string | null {
  const candidate = string(value);
  return candidate && Number.isFinite(Date.parse(candidate)) ? candidate : null;
}

export async function GET() {
  const configured = Boolean(process.env.RECURRENTE_WEBHOOK_SECRET);
  return NextResponse.json({
    service: 'Plata-Life / Recurrente',
    status: configured ? 'configured' : 'pending-configuration',
    message: configured
      ? 'Endpoint listo para validar y procesar eventos firmados.'
      : 'Falta configurar el secreto de firma en el entorno de despliegue.',
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  const secret = process.env.RECURRENTE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Webhook pendiente de configuración.' }, { status: 503 });

  const rawBody = await request.text();
  if (!verifySvixSignature(rawBody, request.headers, secret)) {
    return NextResponse.json({ error: 'Firma de webhook no válida.' }, { status: 401 });
  }

  const messageId = request.headers.get('svix-id');
  if (!messageId || messageId.length > 255) return NextResponse.json({ error: 'Identificador inválido.' }, { status: 400 });

  let event: Record<string, unknown>;
  try { event = object(JSON.parse(rawBody)); }
  catch { return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 }); }

  const eventType = string(event.event_type) ?? string(event.type) ?? 'unknown';
  const nestedData = object(event.data);
  const payload = Object.keys(nestedData).length ? { ...event, ...nestedData, event_type: eventType } : event;
  const subId = getSubscriptionId(payload, eventType);
  const plan = resolveRecurrentePlan(payload);
  const email = findEmail(payload);
  const nextStatus = statusFor(eventType, payload);
  const sql = withServiceRlsScope(getSql());

  try {
    const claimed = await sql`
      INSERT INTO public.billing_webhook_events (provider_message_id, event_type, provider_object_id, outcome)
      VALUES (${messageId}, ${eventType}, ${subId}, 'received')
      ON CONFLICT (provider_message_id) DO NOTHING
      RETURNING id
    `;
    if (!claimed[0]) return NextResponse.json({ received: true, duplicate: true });

    let userId: string | null = null;
    let existingPlan: string | null = null;
    if (subId) {
      const existing = await sql`
        SELECT user_id, plan_code FROM public.app_subscriptions
        WHERE provider_subscription_id = ${subId} LIMIT 1
      `;
      if (existing[0]) {
        userId = String(existing[0].user_id);
        existingPlan = String(existing[0].plan_code);
      }
    }

    if (!userId && email) {
      const users = await sql`
        SELECT id FROM public.app_users
        WHERE lower(email) = ${email} AND email_verified = true
        ORDER BY created_at ASC LIMIT 2
      `;
      if (users.length === 1) userId = String(users[0].id);
    }

    let outcome = 'ignored';
    if (userId && subId && nextStatus) {
      const planCode = plan ?? (existingPlan === 'pro' || existingPlan === 'premium' ? existingPlan : null);
      if (!planCode) {
        outcome = 'unknown_plan';
      } else {
        const amount = planCode === 'pro' ? 3900 : 6900;
        const customer = object(payload.customer);
        const product = object(payload.product);
        const subscription = object(payload.subscription);
        const start = safeDate(subscription.current_period_start ?? payload.current_period_start);
        const currentPeriodEnd = safeDate(subscription.current_period_end ?? payload.current_period_end);
        const cancelAtDate = safeDate(subscription.cancel_at ?? payload.cancel_at);
        const scheduledCancellation = Boolean(
          subscription.cancel_at_period_end ?? payload.cancel_at_period_end
          ?? (cancelAtDate && Date.parse(cancelAtDate) > Date.now())
        );
        // If cancellation is scheduled for a future date, retain access only until that date.
        const end = scheduledCancellation ? (cancelAtDate ?? currentPeriodEnd) : (currentPeriodEnd ?? cancelAtDate);
        const cancelAtEnd = scheduledCancellation;
        const paymentId = eventType.startsWith('intent.') ? string(event.id) : null;
        const actionId = planCode === 'pro' ? 'ACT_7YGC1V2L' : 'ACT_OXLWQ49G';

        if (eventType === 'subscription.create' || eventType === 'intent.succeeded') {
          await sql`
            INSERT INTO public.app_subscriptions
              (user_id, provider_subscription_id, provider_customer_id, provider_product_id,
               provider_action_id, plan_code, status, currency, amount_in_cents,
               current_period_start, current_period_end, last_payment_id, last_event_id)
            VALUES
              (${userId}, ${subId}, ${string(customer.id)}, ${string(product.id)},
               ${actionId}, ${planCode}, ${nextStatus}, 'GTQ', ${amount},
               ${start}, ${end}, ${paymentId}, ${messageId})
            ON CONFLICT (provider_subscription_id) DO UPDATE SET
              user_id = EXCLUDED.user_id,
              provider_customer_id = COALESCE(EXCLUDED.provider_customer_id, app_subscriptions.provider_customer_id),
              provider_product_id = COALESCE(EXCLUDED.provider_product_id, app_subscriptions.provider_product_id),
              provider_action_id = EXCLUDED.provider_action_id,
              plan_code = EXCLUDED.plan_code,
              status = CASE WHEN app_subscriptions.status = 'active' AND EXCLUDED.status = 'pending'
                THEN 'active' ELSE EXCLUDED.status END,
              amount_in_cents = EXCLUDED.amount_in_cents,
              current_period_start = COALESCE(EXCLUDED.current_period_start, app_subscriptions.current_period_start),
              current_period_end = COALESCE(EXCLUDED.current_period_end, app_subscriptions.current_period_end),
              last_payment_id = COALESCE(EXCLUDED.last_payment_id, app_subscriptions.last_payment_id),
              last_event_id = EXCLUDED.last_event_id, updated_at = now()
          `;
          outcome = nextStatus;
        } else {
          await sql`
            UPDATE public.app_subscriptions
            SET status = ${nextStatus},
                cancel_at_period_end = CASE WHEN ${eventType.startsWith('subscription.cancel')}
                  THEN ${cancelAtEnd} ELSE cancel_at_period_end END,
                current_period_start = COALESCE(${start}, current_period_start),
                current_period_end = COALESCE(${end}, current_period_end),
                last_event_id = ${messageId}, updated_at = now()
            WHERE provider_subscription_id = ${subId} AND user_id = ${userId}
          `;
          outcome = nextStatus;
        }
      }
    } else if (!userId && email) {
      outcome = 'email_not_unique_or_unregistered';
    } else if (!subId && eventType.startsWith('intent.')) {
      outcome = 'not_subscription_payment';
    }

    await sql`
      UPDATE public.billing_webhook_events
      SET matched_user_id = ${userId}, outcome = ${outcome}, processed_at = now()
      WHERE provider_message_id = ${messageId}
    `;
    return NextResponse.json({ received: true, outcome });
  } catch (error) {
    console.error('recurrente webhook processing failed', error);
    await sql`DELETE FROM public.billing_webhook_events WHERE provider_message_id = ${messageId}`.catch(() => []);
    return NextResponse.json({ error: 'No se pudo procesar el evento.' }, { status: 500 });
  }
}
