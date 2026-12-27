import { auth } from '@/lib/auth/server';
import { NextResponse } from 'next/server';

export async function authenticatedUser() {
  try {
    const { data: session, error } = await auth.getSession();
    if (error || !session?.user) return null;
    return session.user;
  } catch {
    return null;
  }
}

export function unauthorized() {
  return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
}