/*
 * Loads notes and exposes state and actions used by the notes workspace.
 */
import { useEffect, useState } from 'react';
import { listNotes } from '../services/noteService.js';

export function useNotes(token, { status = 'ACTIVE', labelId, labelRevision } = {}) {
  // Set up the state and effects that keep this view synchronized.
  const [result, setResult] = useState({ notes: null, error: '' });
  const [version, setVersion] = useState(0);

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    const controller = new AbortController();
    listNotes(token, { status, labelId, signal: controller.signal })
      .then((notes) => { if (!controller.signal.aborted) setResult({ notes, error: '' }); })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ notes: null, error: error.message });
      });
    return () => controller.abort();
  }, [token, status, labelId, labelRevision, version]);

  function refresh() {
    // Reload the note data used by the workspace after it changes.
    setResult((current) => current.error ? { notes: null, error: '' } : current);
    setVersion((current) => current + 1);
  }

  return { ...result, refresh };
}
