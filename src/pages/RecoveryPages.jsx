/*
 * Implements the account recovery screens and validates the values collected
 * at each step.
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout, FormError, PasswordField } from '../components/AuthLayout.jsx';
import { EmailCodeFields } from '../components/EmailCodeFields.jsx';
import { useAction } from '../hooks/useAction.js';
import { forgotPassword, resetPassword } from '../services/authService.js';

export function ForgotPasswordPage() {
  const { busy, error, run } = useAction();
  const navigate = useNavigate();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    run(async () => {
      await forgotPassword(email);
      navigate('/reset-password', { state: { email } });
    });
  }

  return (
    <AuthLayout title="Forgot your password?" description="Enter your email to request a password reset code.">
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" />
        </label>
        <FormError error={error} />
        <button type="submit" className="button button-primary" disabled={busy}>
          {busy ? 'Sending…' : 'Send reset code'}
        </button>
      </form>
      <p className="auth-foot"><Link to="/reset-password">I already have a code</Link> · <Link to="/login">Back to sign in</Link></p>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const { hash, state } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [email, setEmail] = useState(state?.email || '');
  const [changed, setChanged] = useState(false);
  const { busy, error, run } = useAction();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    run(async () => {
      const password = values.get('password');
      if (password !== values.get('confirmation')) throw new Error('The passwords do not match.');
      await resetPassword(token ? { token, password } : { email, code: values.get('code'), password });
      setChanged(true);
    });
  }

  return (
    <AuthLayout title={changed ? 'Password updated' : 'Choose a new password'}
      description={changed ? 'Sign in with your new password.'
        : token ? 'Use at least 12 characters for your new password.'
        : 'If your account is eligible, a six-digit code is on its way. Enter it with your new password.'}>
      {!changed && (
        <form className="form-stack" onSubmit={submit}>
          {!token && <EmailCodeFields email={email} onEmailChange={setEmail} />}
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
      <p className="auth-foot">
        {changed ? <Link to="/login">Sign in</Link> : <Link to="/forgot-password">Request another code</Link>}
      </p>
    </AuthLayout>
  );
}
