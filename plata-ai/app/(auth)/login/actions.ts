'use server';

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/server';
import { verifyTurnstileToken } from '@/lib/turnstile';

export type AuthActionState = { status: 'idle' | 'error' | 'success'; message: string };

export async function loginAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const token = formData.get('cf-turnstile-response');
  if (!(await verifyTurnstileToken(token))) {
    return { status: 'error', message: 'Completa la verificación de seguridad e inténtalo nuevamente.' };
  }

  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) {
    return { status: 'error', message: 'Revisa el correo y la contraseña.' };
  }

  try {
    const { error } = await auth.signIn.email({ email, password });
    if (error) {
      return { status: 'error', message: 'No se pudo iniciar sesión. Verifica tus credenciales y que tu correo esté confirmado.' };
    }
  } catch {
    return { status: 'error', message: 'No fue posible conectar con el servicio de autenticación. Inténtalo nuevamente.' };
  }

  redirect('/dashboard');
}