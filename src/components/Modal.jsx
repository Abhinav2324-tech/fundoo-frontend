/*
 * Provides the shared dialog container used by workspace actions.
 */
import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

export function Modal({ title, busy = false, onDismiss, children }) {
  // Set up the state and effects that keep this view synchronized.
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  // Keep the form on this page while the handler processes the submission.
  return (
    <dialog ref={dialog} className="modal" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); if (!busy) onDismiss(); }}>
      <header className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Close dialog" disabled={busy} onClick={onDismiss}>
          <X size={22} aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
