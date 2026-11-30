/*
 * Maintains the note editing form and passes its values to the page that
 * saves the note.
 */
import { useState } from 'react';
import { useAction } from '../hooks/useAction.js';
import { noteColors } from '../utils/noteColors.js';
import { FormError } from './AuthLayout.jsx';
import { Modal } from './Modal.jsx';

export function NoteEditor({ note, onSave, onDismiss }) {
  const readOnly = note?.trashed;
  const [color, setColor] = useState(note?.color || noteColors[0].value);
  const { busy, error, run } = useAction();

  function submit(event) {
    // Keep the form on this page while the handler processes the submission.
    event.preventDefault();
    const { title, content } = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      if (!title.trim() && !content.trim()) throw new Error('Enter a note title or some content.');
      await onSave({ title, content, color });
    });
  }

  return (
    <Modal title={readOnly ? 'View note' : note ? 'Edit note' : 'New note'} busy={busy} onDismiss={onDismiss}>
      <form className="form-stack" onSubmit={submit}>
        <label className="field">
          <span>Title</span>
          <input name="title" readOnly={readOnly} autoFocus maxLength={200} defaultValue={note?.title} placeholder="Note title" />
        </label>
        <label className="field">
          <span>Note</span>
          <textarea name="content" readOnly={readOnly} rows={7} maxLength={20000} defaultValue={note?.content}
            placeholder="Write something to remember…" />
        </label>
        <fieldset className="palette" disabled={readOnly}>
          <legend>Note color</legend>
          <div className="palette-options">
            {noteColors.map((option) => (
              <label className="swatch" key={option.value} title={option.name} style={{ '--swatch': option.value }}>
                <input type="radio" name="color" value={option.value} aria-label={option.name}
                  checked={color === option.value} onChange={() => setColor(option.value)} />
                <span aria-hidden="true" />
              </label>
            ))}
          </div>
        </fieldset>
        <FormError error={error} />
        <footer className="modal-actions">
          <button type="button" className="button button-secondary" disabled={busy} onClick={onDismiss}>{readOnly ? 'Close' : 'Cancel'}</button>
          {!readOnly && <button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save note'}</button>}
        </footer>
      </form>
    </Modal>
  );
}
