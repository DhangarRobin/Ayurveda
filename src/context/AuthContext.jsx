import { createContext, useContext, useState } from 'react';
import { api } from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('fr_session') || 'null'));

  const login = async (role, id, password) => {
    const s = await api.login({ role, id, password });
    localStorage.setItem('fr_session', JSON.stringify(s));
    setSession(s);
    return s;
  };
  const logout = () => {
    localStorage.removeItem('fr_session');
    setSession(null);
  };

  return <Ctx.Provider value={{ session, login, logout }}>{children}</Ctx.Provider>;
}
