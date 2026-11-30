/*
 * Loads notes and exposes state and actions used by the notes workspace.
 */
import { useEffect, useState } from 'react';
import { listNotes } from '../services/noteService.js';

export function useNotes(token, { status = 'ACTIVE', labelId, labelRevision, query = '' } = {}) {
  // Set up the state and effects that keep this view synchronized.
  const key = JSON.stringify([status, labelId, query]);
  const [result, setResult] = useState({ key: null, notes: null, error: '' });
  const [version, setVersion] = useState(0);

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    const controller = new AbortController();
    // Fetch notes for the current view and update the visible list.
    const load = () => listNotes(token, { status, labelId, query, signal: controller.signal })
      .then((notes) => { if (!controller.signal.aborted) setResult({ key, notes, error: '' }); })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, notes: null, error: error.message });
      });

    const debounce = query ? setTimeout(load, 240) : null;
    if (!debounce) load();
    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [token, key, status, labelId, query, labelRevision, version]);

  function refresh() {
    // Reload the note data used by the workspace after it changes.
    setResult((current) => current.error ? { key, notes: null, error: '' } : current);
    setVersion((current) => current + 1);
  }

  return { notes: result.key === key ? result.notes : null, error: result.key === key ? result.error : '', refresh };
}
