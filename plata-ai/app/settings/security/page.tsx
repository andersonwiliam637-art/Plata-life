import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { auth } from '@/lib/auth/server';
import PasswordChangeForm from './password-change-form';

async function SecurityContent() {
  const { data: session } = await auth.getSession();
  if (!session?.user) redirect('/login');

  return (
    <main className="auth-page security-page">
      <Link className="brand" href="/dashboard">
        <span className="brand-mark">✦</span> PLATA<span className="brand-ai"> LIFE</span>
      </Link>
      <section className="auth-card">
        <span className="eyebrow">SEGURIDAD DE TU CUENTA</span>
        <h1>Cambiar contraseña</h1>
        <p>Confirma tu contraseña actual y define una nueva. Neon verificará tu identidad y actualizará la credencial.</p>
        <PasswordChangeForm />
        <p className="auth-switch"><Link href="/dashboard">Volver a Plata-Life</Link></p>
      </section>
    </main>
  );
}

export default function SecurityPage() {
  return (
    <Suspense fallback={<main className="auth-page security-page"><section className="auth-card"><p>Cargando configuración de seguridad…</p></section></main>}>
      <SecurityContent />
    </Suspense>
  );
}