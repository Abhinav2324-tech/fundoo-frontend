/*
 * Collects the reminder date and time for a note and passes the selection to
 * its caller.
 */
import { useAction } from '../hooks/useAction.js';
import { FormError } from './AuthLayout.jsx';
import { Modal } from './Modal.jsx';

function localDateTime(value) {
  // Prepare the date and time value in the format expected by the form control.
  if (!value) return '';
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function ReminderDialog({ note, onSave, onDismiss }) {
  // Look up the time used by this operation.
  const { busy, error, run } = useAction();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const selected = new Date(new FormData(event.currentTarget).get('at'));
    run(async () => {
      if (!(selected.getTime() > Date.now())) throw new Error('Choose a date and time in the future.');
      await onSave(selected.toISOString());
    });
  }

  return (
    <Modal title={note.reminderAt ? 'Edit reminder' : 'Set reminder'} busy={busy} onDismiss={onDismiss}>
      <form className="form-stack" onSubmit={submit}>
        <p className="dialog-copy">Get an email reminder and an alert with a chime while Fundoo Notes is open.</p>
        <label className="field">
          <span>Date and time</span>
          <input name="at" type="datetime-local" defaultValue={localDateTime(note.reminderAt)}
            min={localDateTime(new Date())} autoFocus required />
        </label>
        <FormError error={error} />
        <footer className="modal-actions">
          {note.reminderAt && <button type="button" className="button button-secondary" disabled={busy}
            onClick={() => run(() => onSave(null))}>Clear reminder</button>}
          <button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save reminder'}</button>
        </footer>
      </form>
    </Modal>
  );
}
