/*
 * Implements the account recovery screens and validates the values collected
 * at each step.
 */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthLayout, FormError, PasswordField } from '../components/AuthLayout.jsx';
import { useAction } from '../hooks/useAction.js';
import { forgotPassword, resetPassword } from '../services/authService.js';

export function ForgotPasswordPage() {
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState(false);

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    run(async () => { await forgotPassword(email); setSent(true); });
  }

  return (
    <AuthLayout title={sent ? 'Check your inbox' : 'Forgot your password?'}
      description={sent ? 'If an account uses that address, a reset link is on its way.' : 'Enter your email to request a password reset link.'}>
      {!sent && (
        <form className="form-stack" onSubmit={submit}>
          <label className="field">
            <span>Email address</span>
            <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
          </label>
          <FormError error={error} />
          <button type="submit" className="button button-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="auth-foot"><Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const { busy, error, run } = useAction();
  const [changed, setChanged] = useState(false);

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    run(async () => {
      if (values.get('password') !== values.get('confirmation')) throw new Error('The passwords do not match.');
      await resetPassword(token, values.get('password'));
      setChanged(true);
    });
  }

  return (
    <AuthLayout title={changed ? 'Password updated' : 'Choose a new password'}
      description={changed ? 'Sign in with your new password.' : 'Use at least 12 characters for your new password.'}>
      {token && !changed && (
        <form className="form-stack" onSubmit={submit}>
          <PasswordField label="New password" name="password" autoComplete="new-password"
            minLength={12} maxLength={72} required />
          <PasswordField label="Confirm password" name="confirmation" autoComplete="new-password"
            minLength={12} maxLength={72} required />
          <FormError error={error} />
          <button type="submit" className="button button-primary" disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
      {!token && <FormError error="Open the password reset link from your email." />}
      <p className="auth-foot">
        {changed ? <Link to="/login">Sign in</Link> : <Link to="/forgot-password">Request another link</Link>}
      </p>
    </AuthLayout>
  );
}
