import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ExpenseFeed, Suggestions, History } from '../components/Lists';
import { date } from '../utils/money';

export function Expenses() {
  return <><h1 className="text-2xl font-bold">Expenses</h1><ExpenseFeed groups={useApp().groups} /></>;
}
export function Settlements() {
  const { groups } = useApp();
  return <><h1 className="text-2xl font-bold">Settlements</h1>{groups.map((g) => <Suggestions key={g._id} group={g} />)}<h2 className="font-bold">History</h2><History groups={groups} /></>;
}
export function Profile() {
  const { user, logout } = useAuth();
  const { groups } = useApp();
  return <div className="card space-y-2"><h1 className="text-2xl font-bold">{user.name}</h1><p>{user.email}</p><p className="text-slate-500">Joined {date(user.createdAt)}. Member of {groups.length} groups.</p><button className="btn" onClick={logout}>Logout</button></div>;
}
