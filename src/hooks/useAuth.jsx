/*
 * Maintains authentication state and exposes account and session operations
 * to React components.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);
const sessionKey = 'fundoo.session';

export function AuthProvider({ children }) {
  // Set up the state and effects that keep this view synchronized.
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey));
  const [user, setUser] = useState(null);
  const [checkError, setCheckError] = useState('');

  // Cancel this request when the view changes so its stale result cannot replace the current data.
  useEffect(() => {
    if (!token || user) return undefined;
    const controller = new AbortController();
    auth.profile(token, controller.signal).then(setUser).catch((failure) => {
      if (!controller.signal.aborted && failure.name !== 'AbortError') setCheckError(failure.message);
    });
    return () => controller.abort();
  }, [token, user]);

  // Subscribe while this view is active and remove the listener when it is no longer needed.
  useEffect(() => {
    function invalidate(event) {
      // Discard the session that the application can no longer use.
      if (event.detail !== token) return;
      sessionStorage.removeItem(sessionKey);
      setToken(null);
      setUser(null);
      setCheckError('');
    }
    window.addEventListener('fundoo:unauthorized', invalidate);
    return () => window.removeEventListener('fundoo:unauthorized', invalidate);
  }, [token]);

  async function signIn(credentials) {
    // Save the signed-in session where the rest of the frontend can use it.
    const session = await auth.login(credentials);
    sessionStorage.setItem(sessionKey, session.token);
    setToken(session.token);
    setUser(session.user);
    setCheckError('');
  }

  async function signOut() {
    // Clear the current session so protected views require sign-in again.
    try {
      if (token) await auth.logout(token);
    } finally {
      sessionStorage.removeItem(sessionKey);
      setToken(null);
      setUser(null);
      setCheckError('');
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, checkError, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
