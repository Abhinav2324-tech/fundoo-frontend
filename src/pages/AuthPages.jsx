/*
 * Implements the Fundoo account forms and connects their submissions to the
 * authentication flow.
 */
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout, FormError, PasswordField } from '../components/AuthLayout.jsx';
import { EmailCodeFields } from '../components/EmailCodeFields.jsx';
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
      <p className="auth-foot"><Link to="/verify-email">Verify your email</Link></p>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { busy, error, run } = useAction();
  const navigate = useNavigate();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      await auth.register(values);
      navigate('/verify-email', { state: { email: values.email, sent: true } });
    });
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
  const { hash, state } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [email, setEmail] = useState(state?.email || '');
  const [verified, setVerified] = useState(false);
  const [resent, setResent] = useState(false);
  const { busy, error, run } = useAction();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const code = new FormData(event.currentTarget).get('code');
    run(async () => {
      await auth.verifyEmail(token ? { token } : { email, code });
      setVerified(true);
    });
  }

  function resend() {
    const value = email.trim();
    if (!value) return;
    run(async () => {
      await auth.resendVerification(value);
      setResent(true);
    });
  }

  return (
    <AuthLayout title={verified ? 'Email verified' : 'Verify your email'}
      description={verified ? 'Your Fundoo Notes account is ready.'
        : token ? 'Confirm this address to activate your account.'
        : state?.sent ? 'We sent a six-digit code to your email. It expires in 10 minutes.'
        : 'Enter the six-digit code from your email to activate your account.'}>
      <div className="form-stack">
        {!verified && (
          <form className="form-stack" onSubmit={submit}>
            {!token && <EmailCodeFields email={email} onEmailChange={setEmail} />}
            <FormError error={error} />
            {resent && <p className="notice" role="status">If a new code is available, it will arrive by email.</p>}
            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? 'Working…' : 'Verify email'}
            </button>
            {!token && <button className="button button-secondary" type="button" disabled={busy || !email.trim()}
              onClick={resend}>Resend verification code</button>}
          </form>
        )}
        <Link to="/login">Continue to sign in</Link>
      </div>
    </AuthLayout>
  );
}
