/*
 * Gives account screens a common page layout and displays their supplied
 * form content.
 */
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { Brand } from './Brand.jsx';

// Expose this value to the modules that import it.
export function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-page">
      <aside className="auth-art" aria-hidden="true">
        <Brand />
        <p>A space for<br />your ideas.</p>
      </aside>
      <section className="auth-content">
        <div className="auth-inner">
          <div className="auth-mobile-brand"><Brand /></div>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
        </div>
      </section>
    </main>
  );
}

export function PasswordField({ label = 'Password', ...props }) {
  const [visible, show] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <label className="field">
      <span>{label}</span>
      <span className="password-field">
        <input type={visible ? 'text' : 'password'} {...props} />
        <button type="button" className="icon-button password-visibility"
          aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => show(!visible)}>
          <Icon size={19} aria-hidden="true" />
        </button>
      </span>
    </label>
  );
}

export function FormError({ error }) {
  return error ? <p className="notice notice-error" role="alert">{error}</p> : null;
}
