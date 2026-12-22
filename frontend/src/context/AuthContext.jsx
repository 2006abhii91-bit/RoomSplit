import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const enter = async (path, body) => {
    const data = await api.post(`/auth/${path}`, body);
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };
  useEffect(() => {
    const expired = () => { logout(); toast.info('Session expired. Log in again.'); };
    window.addEventListener('expired', expired);
    if (localStorage.getItem('token')) api.get('/auth/me').then((d) => setUser(d.user)).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
    return () => window.removeEventListener('expired', expired);
  }, []);
  return <Ctx.Provider value={{ user, loading, enter, logout }}>{children}</Ctx.Provider>;
}
