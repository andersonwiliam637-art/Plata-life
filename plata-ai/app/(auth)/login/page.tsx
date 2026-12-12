'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { loginAction, type AuthActionState } from './actions';
import { TurnstileWidget } from '@/components/turnstile-widget';

const initialState: AuthActionState = { status: 'idle', message: '' };

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, initialState);
  const [token, setToken] = useState('');

  return (
    <main className="auth-page">
      <Link className="brand" href="/"><span className="brand-mark">P</span> plata<span className="brand-ai">AI</span></Link>
      <form className="auth-card" action={action}>
        <span className="eyebrow">QUÉ BUENO VERTE</span>
        <h1>Inicia sesión</h1>
        <p>Vuelve a tu espacio financiero.</p>
        <label>Correo electrónico<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="tu@correo.com" /></label>
        <label>Contraseña<input name="password" type="password" autoComplete="current-password" required minLength={8} placeholder="Mínimo 8 caracteres" /></label>
        <TurnstileWidget onToken={setToken} />
        <input type="hidden" name="cf-turnstile-response" value={token} />
        <button className="button full" type="submit" disabled={pending}>{pending ? 'Entrando…' : 'Iniciar sesión'}</button>
        {state.message && <p className="form-message" role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>}
        <p className="auth-switch"><Link href="/forgot-password">¿Olvidaste tu contraseña?</Link></p>
        <p className="auth-switch">¿Aún no tienes cuenta? <Link href="/register">Crear cuenta</Link></p>
        <p className="auth-note">No ingreses datos bancarios ni información sensible en esta versión inicial.</p>
      </form>
    </main>
  );
}
