import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { auth } from '@/lib/auth/server';
import { LogOut, ShieldCheck } from 'lucide-react';
import LifeWorkspace from '@/components/life-workspace';

async function DashboardContent() {
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) redirect('/login');

  async function signOut() {
    'use server';
    await auth.signOut();
    redirect('/login');
  }

    const displayName = user.name?.trim().slice(0, 40) || 'bienvenido';

  return (
    <main className="dashboard-page">
      <aside className="sidebar">
        <Link className="brand" href="/"><span className="brand-mark">✦</span> PLATA<span className="brand-ai"> LIFE</span></Link>
        <div className="side-label">TU ESPACIO</div>
        <a className="side-item active" href="#overview">◫ <span>Resumen</span></a>
        <a className="side-item" href="#finanzas">↔ <span>Finanzas</span></a>
        <a className="side-item" href="#fitness">⌁ <span>Fitness</span></a>
        <a className="side-item" href="#planes">◇ <span>Planes</span></a>
        <a className="side-item" href="#recetarios">♧ <span>Recetarios</span></a>
        <a className="side-item" href="#assistant">◉ <span>Asistente</span></a>
        <div className="sidebar-bottom">
          <ShieldCheck size={16}/><span>Sesión autenticada</span>
          <form action={signOut}><button className="logout"><LogOut size={16}/> Salir</button></form>
        </div>
      </aside>
      <section className="dash-main" id="overview">
        <header className="dash-header">
          <div><span className="eyebrow">TU ESPACIO PERSONAL</span><h1>Hola, {displayName}.</h1><p>Cuida tu dinero. Construye hábitos. Avanza a tu ritmo.</p></div>
          <div className="dash-header-actions">
            <Link className="security-link" href="/settings/security"><ShieldCheck size={16}/> Seguridad</Link>
            <form action={signOut}>
              <button className="logout logout-top" type="submit"><LogOut size={16}/> Cerrar sesión</button>
            </form>
            <div className="dash-avatar" aria-label={`Perfil de ${displayName}`}>{displayName.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>
        <LifeWorkspace/>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<main className="dashboard-page" aria-busy="true"><section className="dash-main"><p>Cargando tu espacio personal…</p></section></main>}>
      <DashboardContent/>
    </Suspense>
  );
}