'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginAction, type AuthActionState } from './actions';
import { TurnstileWidget } from '@/components/turnstile-widget';
import { authClient } from '@/lib/auth/client';

const initialState: AuthActionState = { status: 'idle', message: '' };
const googleOAuthEnabled = process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED !== 'false';

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [token, setToken] = useState('');
  const [oauthPending, setOauthPending] = useState(false);
  const [oauthError, setOauthError] = useState('');

  async function signInWithGoogle() {
    setOauthPending(true);
    setOauthError('');
    try {
      await authClient.signIn.social({ provider: 'google', callbackURL: '/dashboard' });
    } catch {
      setOauthError('No se pudo iniciar sesión con Google. Inténtalo nuevamente.');
      setOauthPending(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/"><span className="brand-mark">✦</span> PLATA<span className="brand-ai"> LIFE</span></Link>
      <section className="auth-card">
        <span className="eyebrow">QUÉ BUENO VERTE</span>
        <h1>Inicia sesión</h1>
        <p>Vuelve a tu espacio financiero.</p>
        {googleOAuthEnabled && <>
          <button className="button full" type="button" onClick={() => void signInWithGoogle()} disabled={oauthPending}>
            {oauthPending ? 'Conectando con Google…' : 'Continuar con Google'}
          </button>
          {oauthError && <p className="form-message" role="alert">{oauthError}</p>}
          <div className="auth-switch">o continúa con tu correo</div>
        </>}
        <form action={action}>
          <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="tu@correo.com" /></label>
          <label>Contraseña<input name="password" type="password" autoComplete="current-password" required minLength={8} placeholder="Mínimo 8 caracteres" /></label>
          <TurnstileWidget onToken={setToken} />
          <input type="hidden" name="cf-turnstile-response" value={token} />
          <button className="button full" type="submit" disabled={pending}>{pending ? 'Entrando…' : 'Iniciar sesión'}</button>
        </form>
        {state.message && <p className="form-message" role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>}
        <p className="auth-switch"><Link href="/forgot-password">¿Olvidaste tu contraseña?</Link></p>
        <p className="auth-switch">¿Aún no tienes cuenta? <Link href="/register">Crear cuenta</Link></p>
        <p className="auth-note">La autenticación de esta versión se gestiona mediante Neon. No ingreses datos bancarios ni información sensible durante las pruebas.</p>
      </section>
    </main>
  );
}