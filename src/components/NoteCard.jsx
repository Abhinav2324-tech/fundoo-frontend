/*
 * Displays a note and connects its visible controls to the workspace
 * actions.
 */
import { Bell, Eye, PencilLine } from 'lucide-react';
import { NoteActions } from './NoteActions.jsx';

const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const reminderFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function backgroundFor(color) {
  // Choose the card background from the note's assigned color.
  const clean = /^#[0-9a-f]{6}$/i.test(color) ? color : '#FFFFFF';
  const [red, green, blue] = [1, 3, 5].map((index) => Number.parseInt(clean.slice(index, index + 2), 16));
  const brightness = .2126 * red + .7152 * green + .0722 * blue;
  return brightness >= 165 ? clean : 'color-mix(in srgb, ' + clean + ' 40%, white)';
}

export function NoteCard({ note, onEdit, onAction, onDelete, onLabels, onReminder, busy }) {
  const OpenIcon = note.trashed ? Eye : PencilLine;
  return (
    <article className="note-card" style={{ '--note-color': backgroundFor(note.color) }}>
      <button type="button" className="note-card-open" onClick={() => onEdit(note)}>
        <span className="note-card-title">
          <span>{note.title || 'Untitled note'}</span><OpenIcon size={17} aria-hidden="true" />
        </span>
        {note.content && <span className="note-card-body">{note.content}</span>}
      </button>
      {note.labels?.length > 0 && <ul className="note-labels" aria-label="Note labels">
        {note.labels.map(({ id, name }) => <li key={id}>{name}</li>)}
      </ul>}
      {note.reminderAt && !note.trashed && (
        <div className="note-reminder">
          <Bell size={14} aria-hidden="true" />
          <time dateTime={note.reminderAt}>
            {note.reminderSentAt ? 'Sent · ' : ''}{reminderFormat.format(new Date(note.reminderAt))}
          </time>
        </div>
      )}
      <footer className="note-card-footer">
        <time dateTime={note.updatedAt}>{dateFormat.format(new Date(note.updatedAt))}</time>
        <NoteActions note={note} busy={busy} onAction={(action) => onAction(note, action)} onDelete={() => onDelete(note)} onLabels={() => onLabels(note)} onReminder={() => onReminder(note)} />
      </footer>
    </article>
  );
}
