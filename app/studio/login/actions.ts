'use server';

import { redirect } from 'next/navigation';
import { assertSameOrigin, attemptLogin } from '@/lib/auth';

export async function loginAction(_: { error?: string }, form: FormData) {
  let result: { error?: string; success?: boolean };
  try {
    await assertSameOrigin();
    result = await attemptLogin(
      String(form.get('username') || ''),
      String(form.get('password') || ''),
    );
  } catch {
    return { error: 'Sign-in is unavailable. Please check the server configuration.' };
  }
  if (result.error) return { error: result.error };
  redirect('/studio');
}
