/*
 * Wraps asynchronous UI actions with shared pending and error state.
 */
import { useState } from 'react';

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action) {
    // Track this asynchronous action and expose its pending and error state to the caller.
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure.message || 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}
