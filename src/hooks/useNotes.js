import { useEffect, useState } from 'react';
import { listNotes } from '../services/noteService.js';

export function useNotes(token, status = 'ACTIVE') {
  const [result, setResult] = useState({ notes: null, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listNotes(token, { status, signal: controller.signal })
      .then((notes) => { if (!controller.signal.aborted) setResult({ notes, error: '' }); })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ notes: null, error: error.message });
      });
    return () => controller.abort();
  }, [token, status, version]);

  function refresh() {
    setResult((current) => current.error ? { notes: null, error: '' } : current);
    setVersion((current) => current + 1);
  }

  return { ...result, refresh };
}
