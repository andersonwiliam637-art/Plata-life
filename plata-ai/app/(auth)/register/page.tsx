'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { registerAction, type AuthActionState } from './actions';
import { TurnstileWidget } from '@/components/turnstile-widget';

const initialState: AuthActionState = { status: 'idle', message: '' };

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, initialState);
  const [token, setToken] = useState('');

  return (
    <main className="auth-page">
      <Link className="brand" href="/"><span className="brand-mark">P</span> plata<span className="brand-ai">AI</span></Link>
      <form className="auth-card" action={action}>
        <span className="eyebrow">TU DINERO, MÁS CLARO</span>
        <h1>Crea tu cuenta</h1>
        <p>Empieza con una base sencilla y privada.</p>
        <label>Nombre<input name="name" required autoComplete="name" maxLength={80} placeholder="Cómo te llamas" /></label>
        <label>Correo electrónico<input name="email" type="email" required autoComplete="email" maxLength={254} placeholder="tu@correo.com" /></label>
        <label>Contraseña<input name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="Mínimo 8 caracteres" /></label>
        <TurnstileWidget onToken={setToken} />
        <input type="hidden" name="cf-turnstile-response" value={token} />
        <button className="button full" type="submit" disabled={pending}>{pending ? 'Creando cuenta…' : 'Crear cuenta gratis'}</button>
        {state.message && <p className="form-message" role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>}
        <p className="auth-switch">¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link></p>
        <p className="auth-note">Al continuar, aceptas que PLATA AI está en desarrollo. No ingreses datos bancarios ni información sensible en esta versión inicial.</p>
      </form>
    </main>
  );
}
