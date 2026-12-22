import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Copy } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { AddExpenseModal } from '../components/Modals';
import { ExpenseFeed, Suggestions, History } from '../components/Lists';
import { BalanceCard, EmptyState, useSubmit } from '../components/ui';
import { inr } from '../utils/money';

function Member({ group, row }) {
  const { user } = useAuth();
  const { reload } = useApp();
  const [remove, busy] = useSubmit(() => api.delete(`/groups/${group._id}/members/${row.user._id}`), 'Member removed', reload);
  const isMember = group.members.some((m) => m._id === row.user._id);
  return (
    <li className="flex justify-between gap-2 py-2"><span>{row.user.name}</span>
      <span className={row.balance < 0 ? 'text-rose-600' : 'text-emerald-600'}>{row.balance < 0 ? `owes ${inr(-row.balance)}` : row.balance > 0 ? `gets ${inr(row.balance)}` : 'settled'}
        {isMember && group.createdBy === user._id && row.user._id !== user._id && !row.balance && <button disabled={busy} onClick={remove} className="ml-3 text-sm text-slate-500 underline">Remove</button>}
      </span></li>
  );
}
export default function GroupDetails() {
  const { id } = useParams();
  const group = useApp().groups.find((g) => g._id === id);
  const [add, setAdd] = useState(false);
  if (!group) return <EmptyState>Group not found.</EmptyState>;
  const copy = async () => {
    try { await navigator.clipboard.writeText(group.inviteCode); toast.success('Code copied'); }
    catch { toast.error('Copy failed. Select the code instead.'); }
  };
  return (<>
    <div className="flex flex-wrap justify-between gap-2"><h1 className="text-2xl font-bold">{group.name}</h1><button className="btn" onClick={() => setAdd(true)}>Add expense</button></div>
    <p className="flex items-center gap-2">Invite code <code className="font-bold">{group.inviteCode}</code><button onClick={copy} aria-label="Copy invite code"><Copy size={18} /></button></p>
    <div className="grid gap-4 sm:grid-cols-2"><BalanceCard label="Total group expenses" value={inr(group.summary.totalExpenses)} /><BalanceCard label="Your balance" value={inr(group.me.balance)} /></div>
    <div className="card"><h2 className="font-bold">Members and balances</h2><ul>{group.balances.map((b) => <Member key={b.user._id} group={group} row={b} />)}</ul></div>
    <Suggestions group={group} />
    <h2 className="font-bold">Expense history</h2><ExpenseFeed groups={[group]} />
    <h2 className="font-bold">Settlement history</h2><History groups={[group]} />
    {add && <AddExpenseModal groupId={id} onClose={() => setAdd(false)} />}
  </>);
}
