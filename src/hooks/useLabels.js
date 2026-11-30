/*
 * Loads label data and keeps the visible label list in sync with changes.
 */
import { useEffect, useState } from 'react';
import { getLabels } from '../services/labelService.js';

export function useLabels(token) {
  // Set up the state and effects that keep this view synchronized.
  const [state, setState] = useState({ items: null, error: '' });
  const [revision, setRevision] = useState(0);

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    const controller = new AbortController();
    getLabels(token, controller.signal)
      .then((items) => { if (!controller.signal.aborted) setState({ items, error: '' }); })
      .catch((error) => {
        if (!controller.signal.aborted) setState((current) => ({ ...current, error: error.message }));
      });
    return () => controller.abort();
  }, [token, revision]);

  function refresh() {
    // Fetch the latest labels and replace the list used by the workspace.
    setState((current) => ({ ...current, error: '' }));
    setRevision((current) => current + 1);
  }

  return { ...state, revision, refresh };
}
