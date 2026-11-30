/*
 * Renders the email code controls and forwards verification and resend
 * interactions.
 */
// Expose this value to the modules that import it.
export function EmailCodeFields({ email, onEmailChange }) {
  return (
    <>
      <label className="field">
        <span>Email address</span>
        <input name="email" type="email" autoComplete="email" maxLength={254}
          required value={email} onChange={(event) => onEmailChange(event.target.value)} />
      </label>
      <label className="field">
        <span>Six-digit code</span>
        <input name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6}" maxLength={6} required placeholder="123456" />
      </label>
    </>
  );
}
