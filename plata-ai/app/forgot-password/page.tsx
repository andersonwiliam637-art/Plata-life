'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { authClient } from '@/lib/auth/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await authClient.emailOtp.requestPasswordReset({ email: email.trim().toLowerCase() });
      setStep('code');
      setMessage('Si existe una cuenta con ese correo, recibirás un código para restablecer la contraseña.');
    } catch {
      setMessage('No se pudo procesar la solicitud. Revisa el correo e inténtalo nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await authClient.emailOtp.resetPassword({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        password,
      });
      setStep('done');
      setMessage('Tu contraseña se actualizó. Ya puedes iniciar sesión con la nueva contraseña.');
    } catch {
      setMessage('El código no es válido o expiró. Comprueba el código e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/"><span className="brand-mark">✦</span> PLATA<span className="brand-ai"> LIFE</span></Link>
      <section className="auth-card">
        <span className="eyebrow">RECUPERAR ACCESO</span>
        <h1>Restablecer contraseña</h1>
        {step === 'email' && (
          <form onSubmit={requestCode}>
            <p>Te enviaremos un código de un solo uso al correo asociado a tu cuenta.</p>
            <label>Correo electrónico<input type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="tu@correo.com"/></label>
            <button className="button full" disabled={busy}>{busy ? 'Enviando…' : 'Enviar código'}</button>
          </form>
        )}
        {step === 'code' && (
          <form onSubmit={resetPassword}>
            <p>Introduce el código enviado a <strong>{email}</strong> y elige una contraseña nueva.</p>
            <label>Código de verificación<input required inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={otp} onChange={event => setOtp(event.target.value.replace(/\s/g, ''))} placeholder="Código recibido por correo"/></label>
            <label>Nueva contraseña<input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="Mínimo 8 caracteres"/></label>
            <button className="button full" disabled={busy}>{busy ? 'Actualizando…' : 'Cambiar contraseña'}</button>
            <button className="button full" type="button" disabled={busy} onClick={() => { setStep('email'); setOtp(''); setPassword(''); setMessage(''); }}>Usar otro correo</button>
          </form>
        )}
        {step === 'done' && <p>Ya puedes volver a iniciar sesión.</p>}
        {message && <p className="form-message" role="status">{message}</p>}
        <p className="auth-switch"><Link href="/login">Volver a iniciar sesión</Link></p>
      </section>
    </main>
  );
}