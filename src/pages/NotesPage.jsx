/*
 * Builds the notes workspace from the current note data, view, and actions.
 */
import { LayoutGrid, Plus, Rows3, StickyNote } from 'lucide-react';
import { useState } from 'react';
import { FormError } from '../components/AuthLayout.jsx';
import { NoteCard } from '../components/NoteCard.jsx';
import { NoteEditor } from '../components/NoteEditor.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNotes } from '../hooks/useNotes.js';
import { createNote, editNote } from '../services/noteService.js';

export function NotesPage() {
  // Look up the item used by this operation.
  const { token } = useAuth();
  const { notes, error, refresh } = useNotes(token);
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

  return (
    <section className="notes-page">
      <div className="notes-banner">
        <div>
          <p className="notes-count">{notes ? notes.length + (notes.length === 1 ? ' note' : ' notes') : 'Your workspace'}</p>
          <h1>Your notes</h1>
        </div>
        <button type="button" className="button button-new" onClick={addNote}>
          <Plus size={21} aria-hidden="true" /> New note
        </button>
      </div>
      <div className="notes-toolbar">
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

      {error && <div className="request-error"><FormError error={error} />
        <button type="button" className="button button-secondary" onClick={refresh}>Try again</button></div>}
      {!notes && !error && <p className="loading-status" role="status">Loading notes…</p>}
      {notes?.length === 0 && (
        <div className="empty-panel">
          <span className="empty-icon"><StickyNote size={28} aria-hidden="true" /></span>
          <h2>No notes yet</h2>
          <p>Create a note for an idea, a list, or anything you want to remember.</p>
          <button type="button" className="button button-secondary" onClick={addNote}>
            <Plus size={19} aria-hidden="true" /> Create a note
          </button>
        </div>
      )}
      {notes?.length > 0 && (
        <div className={'note-grid note-grid--' + layout}>
          {notes.map((note) => <NoteCard key={note.id} note={note} onEdit={showEditor} />)}
        </div>
      )}
      {editor && <NoteEditor note={editor.note} onSave={save} onDismiss={() => setEditor(null)} />}
    </section>
  );
}
