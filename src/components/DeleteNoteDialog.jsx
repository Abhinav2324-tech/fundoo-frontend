/*
 * Displays the note deletion confirmation and forwards the selected action
 * to its caller.
 */
import { useAction } from '../hooks/useAction.js';
import { FormError } from './AuthLayout.jsx';
import { Modal } from './Modal.jsx';

// Expose this value to the modules that import it.
export function DeleteNoteDialog({ note, onConfirm, onDismiss }) {
  const { busy, error, run } = useAction();

  return (
    <Modal title="Delete note permanently?" busy={busy} onDismiss={onDismiss}>
      <div className="form-stack">
        <p className="dialog-copy">“{note.title || 'Untitled note'}” will be permanently deleted.</p>
        <FormError error={error} />
        <footer className="modal-actions">
          <button type="button" className="button button-secondary" autoFocus disabled={busy} onClick={onDismiss}>Cancel</button>
          <button type="button" className="button button-danger" disabled={busy} onClick={() => run(onConfirm)}>
            {busy ? 'Deleting…' : 'Delete note'}
          </button>
        </footer>
      </div>
    </Modal>
  );
}
