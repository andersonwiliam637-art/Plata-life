'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { verifyTurnstileToken } from '@/lib/turnstile';

export type AuthActionState = { status: 'idle' | 'error' | 'success'; message: string };

export async function registerAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const token = formData.get('cf-turnstile-response');
  if (!(await verifyTurnstileToken(token))) {
    return { status: 'error', message: 'Completa la verificación de seguridad e inténtalo nuevamente.' };
  }

  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (name.length < 1 || name.length > 80 || !email || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return { status: 'error', message: 'Revisa el nombre, el correo y la contraseña.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) return { status: 'error', message: 'No se pudo crear la cuenta. Revisa los datos e inténtalo nuevamente.' };
  if (data.session) redirect('/dashboard');
  return { status: 'success', message: 'Cuenta creada. Revisa tu correo para confirmar la dirección antes de iniciar sesión.' };
}
