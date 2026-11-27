import { useEffect, useState } from 'react';
import { getLabels } from '../services/labelService.js';

export function useLabels(token) {
  const [state, setState] = useState({ items: null, error: '' });
  const [revision, setRevision] = useState(0);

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
    setState((current) => ({ ...current, error: '' }));
    setRevision((current) => current + 1);
  }

  return { ...state, revision, refresh };
}
