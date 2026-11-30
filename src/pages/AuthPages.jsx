/*
 * Implements the Fundoo account forms and connects their submissions to the
 * authentication flow.
 */
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout, FormError, PasswordField } from '../components/AuthLayout.jsx';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import * as auth from '../services/authService.js';

export function LoginPage() {
  const { signIn, user } = useAuth();
  const { busy, error, run } = useAction();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      await signIn(values);
      navigate('/', { replace: true });
    });
  }

  return (
    <AuthLayout title="Welcome back" description="Sign in to open your notes.">
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Email address</span>
          <input name="email" type="email" autoComplete="username" required placeholder="you@example.com" />
        </label>
        <PasswordField name="password" autoComplete="current-password" required />
        <Link className="form-aside-link" to="/forgot-password">Forgot password?</Link>
        <FormError error={error} />
        <button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="auth-foot">New here? <Link to="/register">Create an account</Link></p>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [resent, setResent] = useState(false);
  const { busy, error, run } = useAction();

  if (email) {
    return (
      <AuthLayout title="Check your inbox" description={'We sent a verification link to ' + email + '.'}>
        <div className="form-stack">
          <FormError error={error} />
          {resent && <p className="notice" role="status">A new link is on its way.</p>}
          <button className="button button-secondary" type="button" disabled={busy}
            onClick={() => run(async () => { await auth.resendVerification(email); setResent(true); })}>
            Resend verification email
          </button>
          <Link to="/login">Back to sign in</Link>
        </div>
      </AuthLayout>
    );
  }

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => { await auth.register(values); setEmail(values.email); });
  }

  return (
    <AuthLayout title="Create your account" description="Make a private space for your notes.">
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Your name</span>
          <input name="displayName" autoComplete="name" maxLength={100} required placeholder="Your name" />
        </label>
        <label className="field">
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </label>
        <PasswordField name="password" autoComplete="new-password" minLength={12} maxLength={72}
          required placeholder="At least 12 characters" />
        <FormError error={error} />
        <button className="button button-primary" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth-foot">Already signed up? <Link to="/login">Sign in</Link></p>
    </AuthLayout>
  );
}

export function VerifyEmailPage() {
  // Check the email before continuing with the operation.
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [verified, setVerified] = useState(false);
  const { busy, error, run } = useAction();

  return (
    <AuthLayout title={verified ? 'Email verified' : 'Verify your email'}
      description={verified ? 'Your Fundoo Notes account is ready.' : 'Confirm this address to activate your account.'}>
      <div className="form-stack">
        <FormError error={error || (!token ? 'Open the verification link from your email.' : '')} />
        {!verified && token && (
          <button className="button button-primary" type="button" disabled={busy}
            onClick={() => run(async () => { await auth.verifyEmail(token); setVerified(true); })}>
            {busy ? 'Verifying…' : 'Verify email'}
          </button>
        )}
        <Link to="/login">Continue to sign in</Link>
      </div>
    </AuthLayout>
  );
}
