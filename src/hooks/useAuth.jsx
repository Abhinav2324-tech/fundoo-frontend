import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);
const sessionKey = 'fundoo.session';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey));
  const [user, setUser] = useState(null);
  const [checkError, setCheckError] = useState('');

  useEffect(() => {
    if (!token || user) return undefined;
    const controller = new AbortController();
    auth.profile(token, controller.signal).then(setUser).catch((failure) => {
      if (!controller.signal.aborted && failure.name !== 'AbortError') setCheckError(failure.message);
    });
    return () => controller.abort();
  }, [token, user]);

  useEffect(() => {
    function invalidate(event) {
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
    const session = await auth.login(credentials);
    sessionStorage.setItem(sessionKey, session.token);
    setToken(session.token);
    setUser(session.user);
    setCheckError('');
  }

  async function signOut() {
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
