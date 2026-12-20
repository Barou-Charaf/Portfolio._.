'use client';
import { useActionState } from 'react';
import { LockKeyhole, Code2 } from 'lucide-react';
import Link from 'next/link';
import { login } from '@/app/admin/actions';
import { Button } from '@/components/ui/button';
export function LoginForm({ configured }: { configured: boolean }) {
  const [state, action, pending] = useActionState(login, { error: '' });
  return (
    <main id="main-content" tabIndex={-1} className="admin-login">
      <Link href="/en" className="brand">
        <span className="brand-mark">
          <Code2 />
        </span>
        charaf<span className="accent">.dev</span>
      </Link>
      <form action={action} className="login-card panel">
        <div className="panel-icon">
          <LockKeyhole />
        </div>
        <h1>Welcome back.</h1>
        <p className="muted">Sign in to your portfolio workspace.</p>
        {!configured && (
          <div className="setup-notice">
            Supabase isn’t connected yet. Add the environment variables and run the database
            migration to enable secure sign-in. Setup instructions are in README.md.
          </div>
        )}
        <label className="form-field">
          Email address
          <input
            type="email"
            name="email"
            required
            autoComplete="username"
            placeholder="you@example.com"
          />
        </label>
        <label className="form-field">
          Password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="current-password"
            placeholder="Your password"
          />
        </label>
        {state.error && (
          <p role="alert" className="form-error">
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending || !configured}>
          <LockKeyhole size={15} />
          {pending ? 'Signing in…' : 'Sign in securely'}
        </Button>
        <p className="form-note">Private workspace · Authorized administrators only</p>
      </form>
      <Link href="/en" className="muted small">
        Back to portfolio
      </Link>
    </main>
  );
}
