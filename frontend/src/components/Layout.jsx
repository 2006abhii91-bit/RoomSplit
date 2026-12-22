import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Receipt, HandCoins, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AppProvider, useApp } from '../context/AppContext';
import { Loader } from './ui';

const links = [['/', 'Dashboard', LayoutDashboard], ['/groups', 'My Groups', Users], ['/expenses', 'Expenses', Receipt], ['/settlements', 'Settlements', HandCoins], ['/profile', 'Profile', User]];

function Shell() {
  const { user, logout } = useAuth();
  const { loading, error, reload } = useApp();
  const { pathname } = useLocation();
  useEffect(() => { reload(); }, [pathname, reload]); // pick up roommates' changes
  return (
    <div className="md:flex min-h-screen">
      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around bg-indigo-950 p-2 text-indigo-200 md:static md:w-60 md:flex-col md:justify-start md:gap-1 md:p-4">
        <p className="hidden md:block mb-6 text-2xl font-bold text-white">RoomSplit</p>
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} aria-label={label} className={({ isActive }) => `flex gap-3 rounded-xl p-3 transition hover:bg-white/10 ${isActive ? 'bg-white/15 text-white' : ''}`}>
            <Icon size={20} /><span className="hidden md:inline">{label}</span>
          </NavLink>
        ))}
        <button onClick={logout} aria-label="Logout" className="flex gap-3 rounded-xl p-3 hover:bg-white/10 md:mt-auto"><LogOut size={20} /><span className="hidden md:inline">Logout</span></button>
      </nav>
      <div className="min-w-0 flex-1 pb-20 md:pb-0">
        <header className="flex justify-between border-b border-slate-200 bg-white px-5 py-3">
          <b className="text-indigo-950">RoomSplit</b>
          <NavLink to="/profile" className="text-sm"><b>{user.name}</b> <span className="hidden sm:inline text-slate-500">{user.email}</span></NavLink>
        </header>
        <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
          {error && <div role="alert" className="card text-rose-600">{error} <button className="underline" onClick={reload}>Try again</button></div>}
          {loading ? <Loader /> : <Outlet />}
        </main>
      </div>
    </div>
  );
}
export default function Layout() {
  return <AppProvider><Shell /></AppProvider>;
}
