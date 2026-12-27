'use client';
import { CheckCircle2, Crown, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import type { PlanCode } from '@/lib/billing/plans';

type Props = {
  plan: PlanCode;
  status: string;
  loading?: boolean;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
};

const tiers = [
  {
    code: 'free' as const,
    name: 'Free',
    price: 'Q0',
    description: 'Empieza a organizar tu dinero y tus hábitos sin pagar.',
    features: [
      'Registro de ingresos y gastos con balance mensual.',
      'Cuentas personales para ordenar tu dinero.',
      'Presupuestos y metas financieras.',
      'Transferencias entre tus propias cuentas y recordatorios de pagos.',
      'Informes y exportación de tus movimientos.',
      'Registro manual de actividad física.',
      '2 rutinas guiadas para entrenar en casa.',
      '4 recetas iniciales: desayuno, almuerzo, cena y merienda.',
    ],
    href: null,
  },
  {
    code: 'pro' as const,
    name: 'Pro',
    price: 'Q39',
    description: 'Amplía tu biblioteca de entrenamiento y alimentación.',
    features: [
      'Todo lo incluido en Free.',
      'Acceso a los 8 programas de rutinas guiadas con videos.',
      'Biblioteca completa de 13 recetas LATAM.',
      'Recetas organizadas en desayunos, almuerzos, cenas y meriendas.',
    ],
    href: 'https://app.recurrente.com/s/willy-salan/plata-life-pro',
  },
  {
    code: 'premium' as const,
    name: 'Premium',
    price: 'Q69',
    description: 'Añade planificación semanal para llevar tus hábitos con más estructura.',
    features: [
      'Todo lo incluido en Pro.',
      'Menú semanal orientativo de 7 días con desayuno, almuerzo y cena.',
      'Lista de compras semanal basada en el menú.',
      'Guía educativa de nutrición y control de peso con enfoque sostenible.',
    ],
    href: 'https://app.recurrente.com/s/willy-salan/plata-life-bussines',
  },
];

export default function SubscriptionPanel({
  plan,
  status,
  loading = false,
  currentPeriodEnd,
  cancelAtPeriodEnd,
}: Props) {
  const end = currentPeriodEnd
    ? new Intl.DateTimeFormat('es-GT', { dateStyle: 'medium' }).format(new Date(currentPeriodEnd))
    : null;

  return (
    <section className="life-card subscription-panel" id="planes">
      <div className="life-card-heading">
        <div className="life-icon finance"><Crown size={20}/></div>
        <div>
          <h3>Planes y suscripción</h3>
          <p>Compara los beneficios y revisa el plan asociado a tu cuenta</p>
        </div>
      </div>

      <div className="subscription-current">
        <div>
          <span className="subscription-label">PLAN ACTUAL</span>
          <strong>
            {plan === 'premium' ? 'Plata-Life Premium' : plan === 'pro' ? 'Plata-Life Pro' : 'Plata-Life Free'}
          </strong>
          <small>
            {status === 'free'
              ? 'Sin suscripción de pago'
              : status === 'active'
                ? 'Suscripción activa'
                : status === 'canceled'
                  ? 'Cancelación programada'
                  : status}
          </small>
          {end && (
            <small>
              {cancelAtPeriodEnd ? 'Acceso vigente hasta ' : 'Período hasta '}
              {end}
            </small>
          )}
        </div>
        <span className="subscription-active">
          <ShieldCheck size={14}/>
          {plan === 'free' ? 'Plan gratuito' : 'Acceso validado'}
        </span>
      </div>

      <div className="subscription-tier-grid">
        {tiers.map((tier) => {
          const current = tier.code === plan;
          const included = (tier.code === 'free' && plan !== 'free')
            || (tier.code === 'pro' && plan === 'premium');
          const canPurchase = (plan === 'free' && (tier.code === 'pro' || tier.code === 'premium'))
            || (plan === 'pro' && tier.code === 'premium');

          return (
            <article className={'subscription-tier' + (current ? ' is-current' : '')} key={tier.code}>
              <div className="subscription-tier-top">
                <span>{tier.name}</span>
                {current && <span className="subscription-current-tag">ACTUAL</span>}
              </div>
              <strong>{tier.price}<small> / mes</small></strong>
              <p>{tier.description}</p>
              <ul>
                {tier.features.map((feature) => (
                  <li key={feature}><CheckCircle2 size={14}/>{feature}</li>
                ))}
              </ul>

              {current ? (
                <span className="subscription-current-button">Plan seleccionado</span>
              ) : included ? (
                <span className="subscription-current-button">Incluido en tu plan</span>
              ) : canPurchase && tier.href && loading ? (
                <span className="subscription-current-button">Consultando suscripción…</span>
              ) : canPurchase && tier.href ? (
                <a className="subscription-cta" href={tier.href} target="_blank" rel="noopener noreferrer">
                  {plan === 'pro' ? 'Actualizar a Premium' : 'Elegir ' + tier.name}
                  <ExternalLink size={14}/>
                </a>
              ) : (
                <span className="subscription-current-button">Incluido en tu plan</span>
              )}
            </article>
          );
        })}
      </div>

      <p className="subscription-note">
        <Sparkles size={14}/>
        Antes de comprar, verifica tu correo en Plata-Life y utiliza ese mismo correo en el checkout de Recurrente.
        El plan de pago se activa únicamente después de validar el cobro firmado que envía Recurrente.
      </p>
    </section>
  );
}
