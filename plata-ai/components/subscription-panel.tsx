'use client';
import { CheckCircle2, Crown, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import type { PlanCode } from '@/lib/billing/plans';
type Props = { plan: PlanCode; status: string; loading?: boolean; currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean };
const tiers = [
  { code: 'free' as const, name: 'Free', price: 'Q0', description: 'Organiza tu dinero y tus hábitos.', features: ['Finanzas personales básicas', '2 rutinas guiadas', 'Recetario básico LATAM'], href: null },
  { code: 'pro' as const, name: 'Pro', price: 'Q39', description: 'Más herramientas para una vida organizada.', features: ['Todo lo de Free', '8 rutinas guiadas con video', 'Recetario LATAM ampliado'], href: 'https://app.recurrente.com/s/willy-salan/plata-life-pro' },
  { code: 'premium' as const, name: 'Premium', price: 'Q69', description: 'Una experiencia completa de finanzas y bienestar.', features: ['Todo lo de Pro', 'Menú semanal y lista de compras', 'Guía educativa de control de peso'], href: 'https://app.recurrente.com/s/willy-salan/plata-life-bussines' },
];
export default function SubscriptionPanel({ plan, status, loading = false, currentPeriodEnd, cancelAtPeriodEnd }: Props) {
  const end = currentPeriodEnd ? new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium' }).format(new Date(currentPeriodEnd)) : null;
  return <section className="life-card subscription-panel" id="planes">
    <div className="life-card-heading"><div className="life-icon finance"><Crown size={20}/></div><div><h3>Tu plan Plata-Life</h3><p>Suscripción y beneficios de tu cuenta</p></div></div>
    <div className="subscription-current"><div><span className="subscription-label">PLAN ACTUAL</span><strong>{plan === 'premium' ? 'Plata-Life Premium' : plan === 'pro' ? 'Plata-Life Pro' : 'Plata-Life Free'}</strong><small>{status === 'free' ? 'Sin suscripción de pago' : status === 'active' ? 'Suscripción activa' : status === 'canceled' ? 'Cancelación programada' : status}</small>{end && <small>{cancelAtPeriodEnd ? 'Acceso vigente hasta ' : 'Período hasta '}{end}</small>}</div><span className="subscription-active"><ShieldCheck size={14}/>{plan === 'free' ? 'Plan gratuito' : 'Acceso validado'}</span></div>
    <div className="subscription-tier-grid">{tiers.map((tier) => { const current = tier.code === plan; return <article className={'subscription-tier' + (current ? ' is-current' : '')} key={tier.code}>
      <div className="subscription-tier-top"><span>{tier.name}</span>{current && <span className="subscription-current-tag">ACTUAL</span>}</div>
      <strong>{tier.price}<small> / mes</small></strong><p>{tier.description}</p>
      <ul>{tier.features.map((feature) => <li key={feature}><CheckCircle2 size={14}/>{feature}</li>)}</ul>
      {current ? <span className="subscription-current-button">Plan seleccionado</span> : tier.href && plan === 'free' && !loading && status === 'free' ? <a className="subscription-cta" href={tier.href} target="_blank" rel="noopener noreferrer">Elegir {tier.name} <ExternalLink size={14}/></a> : tier.href && loading ? <span className="subscription-current-button">Consultando suscripción…</span> : tier.href && plan !== 'free' ? <span className="subscription-current-button">Gestiona tu plan actual antes de cambiar</span> : <span className="subscription-current-button">Gratis para siempre</span>}
    </article>; })}</div>
    <p className="subscription-note"><Sparkles size={14}/> Para asociar tu compra, usa el mismo correo con el que inicias sesión en Plata-Life. El acceso de pago se activa al validar el cobro de Recurrente.</p>
  </section>;
}
