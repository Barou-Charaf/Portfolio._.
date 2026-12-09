'use server';
import { redirect } from 'next/navigation';
import { configured, sessionClient } from '@/lib/supabase/server';
import { z } from 'zod';
export async function login(_state: { error: string }, form: FormData) {
  if (!configured())
    return { error: 'Connect Supabase to enable administrator sign-in. See README.md for setup.' };
  const parsed = z
    .object({ email: z.email(), password: z.string().min(8).max(200) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: 'Enter a valid email and password.' };
  try {
    const db = await sessionClient();
    const { data, error } = await db.auth.signInWithPassword(parsed.data);
    if (error || !data.user) return { error: 'Invalid credentials or account unavailable.' };
    const { data: admin } = await db
      .from('administrators')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (!admin) {
      await db.auth.signOut();
      return { error: 'This account does not have administrator access.' };
    }
  } catch {
    return { error: 'Authentication service unavailable. Try again later.' };
  }
  redirect('/admin');
}
export async function logout() {
  if (configured()) {
    const db = await sessionClient();
    await db.auth.signOut();
  }
  redirect('/admin/login');
}
