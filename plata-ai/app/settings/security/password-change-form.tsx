'use client';

import { FormEvent, useState } from 'react';
import { authClient } from '@/lib/auth/client';

export default function PasswordChangeForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'success' | 'error' | ''>('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setStatus('');

    if (newPassword.length < 8 || newPassword.length > 128) {
      setStatus('error');
      setMessage('La nueva contraseña debe tener entre 8 y 128 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus('error');
      setMessage('La confirmación no coincide con la nueva contraseña.');
      return;
    }
    if (currentPassword === newPassword) {
      setStatus('error');
      setMessage('La nueva contraseña debe ser diferente de la actual.');
      return;
    }

    setBusy(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) throw new Error(error.message || 'No se pudo cambiar la contraseña.');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus('success');
      setMessage('Contraseña actualizada. Las demás sesiones de tu cuenta se cerraron.');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'No se pudo cambiar la contraseña. Verifica tu contraseña actual e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>Contraseña actual
        <input type="password" required maxLength={128} autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} />
      </label>
      <label>Nueva contraseña
        <input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={newPassword} onChange={event => setNewPassword(event.target.value)} placeholder="Mínimo 8 caracteres" />
      </label>
      <label>Confirmar nueva contraseña
        <input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repite la nueva contraseña" />
      </label>
      <button className="button full" type="submit" disabled={busy}>
        {busy ? 'Actualizando…' : 'Cambiar contraseña'}
      </button>
      {message && <p className="form-message" role={status === 'error' ? 'alert' : 'status'}>{message}</p>}
      <p className="auth-note">Por seguridad, se cerrarán las sesiones de los demás dispositivos. Esta operación no elimina tus datos financieros.</p>
    </form>
  );
}