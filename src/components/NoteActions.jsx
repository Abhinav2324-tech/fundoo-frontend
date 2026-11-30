/*
 * Renders the available note actions and forwards the user's selections.
 */
import { Archive, ArchiveRestore, Bell, Ellipsis, Pin, PinOff, RotateCcw, Tag, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function NoteActions({ note, busy, onAction, onDelete, onLabels, onReminder }) {
  // Set up the state and effects that keep this view synchronized.
  const menu = useRef(null);

  // Subscribe while this view is active and remove the listener when it is no longer needed.
  useEffect(() => {
    function closeOutside(event) {
      // Dismiss the menu when the user clicks outside its controls.
      if (!menu.current?.contains(event.target) && menu.current?.open) menu.current.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  const pinLabel = note.pinned ? 'Unpin note' : 'Pin note';
  const PinIcon = note.pinned ? PinOff : Pin;
  const archiveLabel = note.archived ? 'Unarchive note' : 'Archive note';
  const ArchiveIcon = note.archived ? ArchiveRestore : Archive;

  function run(action) {
    menu.current.open = false;
    action();
  }

  return (
    <div className="note-card-actions">
      {!note.trashed && !note.archived && (
        <button className="icon-button" type="button" aria-label={pinLabel} title={pinLabel}
          disabled={busy} onClick={() => onAction(note.pinned ? 'UNPIN' : 'PIN')}>
          <PinIcon size={17} aria-hidden="true" />
        </button>
      )}
      <details className="note-menu" ref={menu} onKeyDown={(event) => {
        if (event.key === 'Escape' && menu.current.open) {
          event.stopPropagation();
          menu.current.open = false;
          menu.current.querySelector('summary').focus();
        }
      }}>
        <summary className="icon-button" aria-label="Note actions" title="Note actions">
          <Ellipsis size={19} aria-hidden="true" />
        </summary>
        <div className="note-menu-panel">
          {note.trashed ? (
            <>
              <button type="button" disabled={busy} onClick={() => run(() => onAction('RESTORE'))}>
                <RotateCcw size={17} aria-hidden="true" /> Restore note
              </button>
              <button type="button" className="text-danger" disabled={busy} onClick={() => run(onDelete)}>
                <Trash2 size={17} aria-hidden="true" /> Delete permanently
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={() => run(() => onAction(note.archived ? 'UNARCHIVE' : 'ARCHIVE'))}>
                <ArchiveIcon size={17} aria-hidden="true" /> {archiveLabel}
              </button>
              <button type="button" disabled={busy} onClick={() => run(onReminder)}>
                <Bell size={17} aria-hidden="true" /> {note.reminderAt ? 'Edit reminder' : 'Set reminder'}
              </button>
              <button type="button" disabled={busy} onClick={() => run(onLabels)}>
                <Tag size={17} aria-hidden="true" /> Labels
              </button>
              <button type="button" disabled={busy} onClick={() => run(() => onAction('TRASH'))}>
                <Trash2 size={17} aria-hidden="true" /> Move to Trash
              </button>
            </>
          )}
        </div>
      </details>
    </div>
  );
}
