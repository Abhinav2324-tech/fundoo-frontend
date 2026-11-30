/*
 * Renders the dialogs used to manage note labels and delivers confirmed
 * changes to the caller.
 */
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useAction } from '../hooks/useAction.js';
import { createLabel, deleteLabel, renameLabel } from '../services/labelService.js';
import { FormError } from './AuthLayout.jsx';
import { Modal } from './Modal.jsx';

export function ManageLabelsDialog({ token, labels, onDismiss }) {
  // Create label using the supplied values.
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { busy, error, run } = useAction();

  function submit(event, target) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get('name').trim();
    if (!name) return;
    run(async () => {
      if (target) {
        await renameLabel(token, target.id, name);
        setEditing(null);
      } else {
        await createLabel(token, name);
        form.reset();
      }
      labels.refresh();
    });
  }

  function remove() {
    // Delete label using the supplied values.
    run(async () => {
      await deleteLabel(token, deleting.id);
      setDeleting(null);
      labels.refresh();
    });
  }

  return (
    <Modal title="Manage labels" busy={busy} onDismiss={onDismiss}>
      <div className="form-stack">
        <form className="inline-form" onSubmit={(event) => submit(event, null)}>
          <label className="field"><span>New label</span><input name="name" maxLength={60} required autoFocus /></label>
          <button className="button button-primary" disabled={busy}><Plus size={18} aria-hidden="true" /> Add</button>
        </form>
        <FormError error={error || labels.error} />
        {!labels.items && !labels.error && <p className="loading-status" role="status">Loading labels…</p>}
        {labels.error && <button type="button" className="button button-secondary" onClick={labels.refresh}>Reload labels</button>}
        {labels.items?.length === 0 && <p className="dialog-copy">Labels group related notes.</p>}
        {labels.items?.length > 0 && (
          <ul className="label-manager-list">
            {labels.items.map((label) => (
              <li key={label.id}>
                {editing?.id === label.id ? (
                  <form className="inline-form" onSubmit={(event) => submit(event, label)}>
                    <label className="field"><span>Edit label</span>
                      <input name="name" defaultValue={label.name} maxLength={60} required autoFocus /></label>
                    <button className="button button-primary" disabled={busy}>Save</button>
                    <button type="button" className="button button-secondary" disabled={busy}
                      onClick={() => setEditing(null)}>Cancel</button>
                  </form>
                ) : (
                  <div className="label-manager-row">
                    <span>{label.name}</span>
                    <button className="icon-button" type="button" aria-label={'Rename ' + label.name}
                      title="Rename label" disabled={busy} onClick={() => { setEditing(label); setDeleting(null); }}>
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button className="icon-button" type="button" aria-label={'Delete ' + label.name}
                      title="Delete label" disabled={busy} onClick={() => { setDeleting(label); setEditing(null); }}>
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                )}
                {deleting?.id === label.id && (
                  <div className="label-delete">
                    <p>Delete this label? Your notes will stay in your workspace.</p>
                    <div className="modal-actions">
                      <button type="button" className="button button-secondary" disabled={busy}
                        onClick={() => setDeleting(null)}>Cancel</button>
                      <button type="button" className="button button-danger" disabled={busy} onClick={remove}>Delete label</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}

export function LabelNoteDialog({ note, labels, onSave, onDismiss }) {
  const [selected, setSelected] = useState(() => new Set(note.labels?.map(({ id }) => id)));
  const { busy, error, run } = useAction();

  function toggle(id) {
    // Remove the selected record from storage.
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const currentIds = labels.items.filter(({ id }) => selected.has(id)).map(({ id }) => id);
    run(() => onSave(currentIds));
  }

  return (
    <Modal title="Labels for this note" busy={busy} onDismiss={onDismiss}>
      <form className="form-stack" onSubmit={submit}>
        <FormError error={error || labels.error} />
        {!labels.items && !labels.error && <p className="loading-status" role="status">Loading labels…</p>}
        {labels.items?.length === 0 && <p className="dialog-copy">Create a label in the sidebar first.</p>}
        {labels.items?.length > 0 && (
          <fieldset className="label-checklist">
            <legend className="sr-only">Select labels</legend>
            {labels.items.map(({ id, name }) => (
              <label key={id}><input type="checkbox" checked={selected.has(id)} onChange={() => toggle(id)} /> {name}</label>
            ))}
          </fieldset>
        )}
        <footer className="modal-actions">
          <button type="button" className="button button-secondary" disabled={busy} onClick={onDismiss}>Cancel</button>
          <button className="button button-primary" disabled={busy || !labels.items?.length}>
            {busy ? 'Saving…' : 'Apply labels'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
