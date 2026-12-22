import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [state, setState] = useState({ groups: [], loading: true, error: '' });
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const { groups } = await api.get('/groups');
      const full = await Promise.all(groups.map(async ({ _id }) => {
        const [g, money, e, s] = await Promise.all([api.get(`/groups/${_id}`), api.get(`/balances/${_id}`),
          api.get(`/expenses/group/${_id}`), api.get(`/settlements/group/${_id}`)]);
        return { ...g.group, ...money, expenses: e.expenses, settlements: s.settlements };
      }));
      if (run === latest.current) setState({ groups: full, loading: false, error: '' });
    } catch (e) {
      if (run === latest.current) setState((old) => ({ ...old, loading: false, error: e.message }));
    }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return <Ctx.Provider value={{ ...state, reload }}>{children}</Ctx.Provider>;
}
