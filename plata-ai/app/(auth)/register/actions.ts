'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { verifyTurnstileToken } from '@/lib/turnstile';

export type AuthActionState = { status: 'idle' | 'error' | 'success'; message: string };

export async function registerAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const token = formData.get('cf-turnstile-response');
  if (!(await verifyTurnstileToken(token))) {
    return { status: 'error', message: 'Completa la verificación de seguridad e inténtalo nuevamente.' };
  }

  const name = String(formData.get('name') ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (name.length < 1 || !email || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
    return { status: 'error', message: 'Revisa el nombre, el correo y la contraseña (mínimo 8 caracteres).' };
  }

  try {
    const { error } = await auth.signUp.email({ name, email, password });
    if (error) {
      return { status: 'error', message: 'No se pudo crear la cuenta. Comprueba los datos o intenta iniciar sesión.' };
    }
  } catch {
    return { status: 'error', message: 'No fue posible conectar con el servicio de autenticación. Inténtalo nuevamente.' };
  }

  redirect('/verify-email?email=' + encodeURIComponent(email));
}