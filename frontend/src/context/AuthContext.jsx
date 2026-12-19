import { createContext, useContext, useEffect, useState } from 'react';
import { request } from '../lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('syncsas_token'));
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(token));
  useEffect(() => {
    if (!token) { setChecking(false); return; }
    request('/auth/me', {}, token).then(data => setUser(data.user)).catch(() => {
      localStorage.removeItem('syncsas_token'); setToken(null); setUser(null);
    }).finally(() => setChecking(false));
  }, [token]);
  const login = (data) => { localStorage.setItem('syncsas_token', data.token); setToken(data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('syncsas_token'); setToken(null); setUser(null); };
  return <AuthContext.Provider value={{ token, user, checking, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
