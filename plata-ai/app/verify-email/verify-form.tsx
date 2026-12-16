'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth/client';

type Props = { initialEmail: string };

export default function VerifyEmailForm({ initialEmail }: Props) {
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await authClient.emailOtp.verifyEmail({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });
      router.replace('/dashboard');
      router.refresh();
    } catch {
      setMessage('El código no es válido o expiró. Comprueba el código e inténtalo nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    if (!email.trim()) {
      setMessage('Escribe el correo que utilizaste para registrarte.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await authClient.emailOtp.sendVerificationOtp({
        email: email.trim().toLowerCase(),
        type: 'email-verification',
      });
      setMessage('Si la cuenta está pendiente de verificación, recibirás un nuevo código.');
    } catch {
      setMessage('No se pudo enviar el código. Revisa el correo e inténtalo nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/"><span className="brand-mark">✦</span> PLATA<span className="brand-ai"> LIFE</span></Link>
      <form className="auth-card" onSubmit={verify}>
        <span className="eyebrow">VERIFICACIÓN DE CUENTA</span>
        <h1>Confirma tu correo</h1>
        <p>Introduce el código de un solo uso que enviamos a tu correo electrónico.</p>
        <label>Correo electrónico
          <input type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="tu@correo.com"/>
        </label>
        <label>Código de verificación
          <input required inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={otp} onChange={event => setOtp(event.target.value.replace(/\s/g, ''))} placeholder="Código recibido por correo"/>
        </label>
        <button className="button full" type="submit" disabled={busy}>{busy ? 'Verificando…' : 'Verificar correo'}</button>
        <button className="button full" type="button" disabled={busy} onClick={() => void resendCode()}>{busy ? 'Procesando…' : 'Reenviar código'}</button>
        {message && <p className="form-message" role="status">{message}</p>}
        <p className="auth-switch"><Link href="/login">Volver a iniciar sesión</Link></p>
      </form>
    </main>
  );
}