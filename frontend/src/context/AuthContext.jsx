// Keeps track of the logged-in user for the whole app.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, session } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (session.getToken() ? session.getUser() : null));

  const login = useCallback(async (username, password) => {
    const data = await api.post('/auth/login', { username, password });
    session.save(data.token, data.user);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
  }, []);

  // The API client fires this event when the token has expired
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('smartcare:logout', onLogout);
    return () => window.removeEventListener('smartcare:logout', onLogout);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
