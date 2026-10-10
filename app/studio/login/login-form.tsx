'use client';

import { useActionState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Brand } from '@/components/brand';
import { loginAction } from './actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, { error: '' });
  return (
    <main className="login-screen">
      <div className="login-panel">
        <Brand />
        <div className="login-heading">
          <LockKeyhole size={22} />
          <p className="eyebrow">STAFF WORKSPACE</p>
        </div>
        <h1>Welcome back.</h1>
        <p className="muted">Sign in to manage orders and customers.</p>
        <form action={action}>
          <label>
            Username
            <input name="username" autoComplete="username" required maxLength={100} />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={512}
            />
          </label>
          {state.error && (
            <p className="form-error" role="alert">
              {state.error}
            </p>
          )}
          <button className="button full-width" disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in securely'}
          </button>
        </form>
        <p className="fine-print">Authorised staff only.</p>
      </div>
    </main>
  );
}
