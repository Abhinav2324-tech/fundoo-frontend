/*
 * Builds the notes workspace from the current note data, view, and actions.
 */
import { Archive, Bell, LayoutGrid, Plus, Rows3, Search, StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { LabelNoteDialog } from '../components/LabelDialogs.jsx';
import { assignLabels } from '../services/labelService.js';
import { FormError } from '../components/AuthLayout.jsx';
import { DeleteNoteDialog } from '../components/DeleteNoteDialog.jsx';
import { NoteCard } from '../components/NoteCard.jsx';
import { NoteEditor } from '../components/NoteEditor.jsx';
import { SearchBar } from '../components/SearchBar.jsx';
import { ReminderDialog } from '../components/ReminderDialog.jsx';
import { useAction } from '../hooks/useAction.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNotes } from '../hooks/useNotes.js';
import { changeNoteState, clearReminder, createNote, deleteNote, editNote, setReminder } from '../services/noteService.js';

const noteViews = {
  ACTIVE: { title: 'Your notes', empty: 'No notes yet', detail: 'Create a note for an idea, a list, or anything you want to remember.', Icon: StickyNote },
  REMINDERS: { title: 'Reminders', empty: 'No reminders yet', detail: 'Set a reminder from a note’s actions menu to see it here.', Icon: Bell },
  ARCHIVED: { title: 'Archive', empty: 'Nothing in Archive', detail: 'Archived notes are kept here until you need them again.', Icon: Archive },
  TRASHED: { title: 'Trash', empty: 'Trash is empty', detail: 'Notes you move to Trash can be restored or deleted here.', Icon: Trash2 },
};

export function NotesPage({ status = 'ACTIVE', label }) {
  // Look up the item used by this operation.
  const { token } = useAuth();
  const { labels } = useOutletContext();
  const [search, setSearch] = useState('');
  const query = search.trim();
  const { notes, error, refresh } = useNotes(token, { status, labelId: label?.id, labelRevision: labels.revision, query });
  const { title, empty, detail, Icon } = noteViews[status];
  const canCreate = status === 'ACTIVE' && !label;
  const [labelTarget, setLabelTarget] = useState(null);
  const [reminderTarget, setReminderTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const actions = useAction();
  const [editor, setEditor] = useState(null);
  const [layout, setLayout] = useState(() => localStorage.getItem('fundoo.layout') === 'list' ? 'list' : 'grid');
  const showEditor = (note) => setEditor({ note });
  const addNote = () => showEditor(null);

  function changeLayout(value) {
    localStorage.setItem('fundoo.layout', value);
    setLayout(value);
  }

  async function save(values) {
    // Save the current editor values and refresh the workspace state as needed.
    if (editor.note) await editNote(token, editor.note.id, values);
    else await createNote(token, values);
    setEditor(null);
    refresh();
  }

  function changeState(note, action) {
    // Send the selected lifecycle action for the current note.
    actions.run(async () => { await changeNoteState(token, note.id, action); refresh(); });
  }

  async function permanentlyDelete() {
    // Delete note using the supplied values.
    await deleteNote(token, deleteTarget.id);
    setDeleteTarget(null);
    refresh();
  }

  async function saveLabels(ids) {
    // Submit the editor's selected labels for the note.
    await assignLabels(token, labelTarget.id, ids);
    setLabelTarget(null);
    refresh();
  }

  async function saveReminder(at) {
    // Pass the editor's reminder values to the note action.
    if (at) await setReminder(token, reminderTarget.id, at);
    else await clearReminder(token, reminderTarget.id);
    setReminderTarget(null);
    refresh();
  }

  const pinned = status === 'ACTIVE' ? notes?.filter((note) => note.pinned) : [];
  const others = pinned?.length ? notes.filter((note) => !note.pinned) : notes;
  const groups = pinned?.length
    ? [{ header: 'Pinned', items: pinned }, { header: 'Other notes', items: others }]
    : [{ header: '', items: others }];

  return (
    <section className="notes-page">
      <div className="notes-banner">
        <div>
          <p className="notes-count" aria-live="polite">{notes
            ? notes.length + (query ? notes.length === 1 ? ' match' : ' matches' : notes.length === 1 ? ' note' : ' notes')
            : query ? 'Searching…' : 'Your workspace'}</p>
          <h1>{label?.name || title}</h1>
        </div>
        {canCreate && (
          <button type="button" className="button button-new" onClick={addNote}>
            <Plus size={21} aria-hidden="true" /> New note
          </button>
        )}
      </div>
      <div className="notes-toolbar">
        {status !== 'REMINDERS' && <SearchBar value={search} onChange={setSearch} />}
        <div className="layout-switch" role="group" aria-label="Note layout">
          <button className="icon-button" type="button" title="Grid view" aria-label="Grid view"
            aria-pressed={layout === 'grid'} onClick={() => changeLayout('grid')}>
            <LayoutGrid size={19} aria-hidden="true" />
          </button>
          <button className="icon-button" type="button" title="List view" aria-label="List view"
            aria-pressed={layout === 'list'} onClick={() => changeLayout('list')}>
            <Rows3 size={21} aria-hidden="true" />
          </button>
        </div>
      </div>

      <FormError error={actions.error} />
      {error && <div className="request-error"><FormError error={error} />
        <button type="button" className="button button-secondary" onClick={refresh}>Try again</button></div>}
      {!notes && !error && <p className="loading-status" role="status">Loading notes…</p>}
      {notes?.length === 0 && query && (
        <div className="empty-panel">
          <span className="empty-icon"><Search size={26} aria-hidden="true" /></span>
          <h2>No matching notes</h2>
          <p>Try another word or clear the search to see this view again.</p>
          <button type="button" className="button button-secondary" onClick={() => setSearch('')}>Clear search</button>
        </div>
      )}
      {notes?.length === 0 && !query && (
        <div className="empty-panel">
          <span className="empty-icon"><Icon size={28} aria-hidden="true" /></span>
          <h2>{label ? 'No active notes with this label' : empty}</h2>
          <p>{label ? 'Assign this label to a note from its actions menu.' : detail}</p>
          {canCreate && <button type="button" className="button button-secondary" onClick={addNote}>
            <Plus size={19} aria-hidden="true" /> Create a note
          </button>}
        </div>
      )}
      {groups.filter(({ items }) => items?.length).map(({ header, items }) => (
        <section className="note-group" key={header} aria-label={header || 'Notes'}>
          {header && <h2>{header}</h2>}
          <div className={'note-grid note-grid--' + layout}>
            {items.map((note) => <NoteCard key={note.id} note={note} onEdit={showEditor}
              busy={actions.busy} onAction={changeState} onDelete={setDeleteTarget} onLabels={setLabelTarget} onReminder={setReminderTarget} />)}
          </div>
        </section>
      ))}
      {reminderTarget && <ReminderDialog note={reminderTarget} onSave={saveReminder} onDismiss={() => setReminderTarget(null)} />}
      {labelTarget && <LabelNoteDialog note={labelTarget} labels={labels} onSave={saveLabels} onDismiss={() => setLabelTarget(null)} />}
      {deleteTarget && <DeleteNoteDialog note={deleteTarget} onConfirm={permanentlyDelete} onDismiss={() => setDeleteTarget(null)} />}
      {editor && <NoteEditor note={editor.note} onSave={save} onDismiss={() => setEditor(null)} />}
    </section>
  );
}
