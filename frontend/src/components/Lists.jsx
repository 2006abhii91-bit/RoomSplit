import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { inr, date } from '../utils/money';
import { EmptyState, useSubmit } from './ui';
import { SettleUpModal } from './Modals';

export function GroupCard({ group }) {
  const b = group.me.balance;
  return (
    <Link to={`/groups/${group._id}`} className="card block transition hover:border-indigo-400">
      <h3 className="font-bold">{group.name}</h3>
      <p className="text-sm text-slate-500">{group.members.length} members, {inr(group.summary.totalExpenses)} spent</p>
      <p className={`mt-2 font-medium ${b < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>{b < 0 ? `You owe ${inr(-b)}` : b > 0 ? `You are owed ${inr(b)}` : 'Settled up'}</p>
    </Link>
  );
}

function ExpenseCard({ expense: x, group }) {
  const { user } = useAuth();
  const { reload } = useApp();
  const [remove, busy] = useSubmit(() => api.delete(`/expenses/${x._id}`), 'Expense deleted', reload);
  const [confirm, setConfirm] = useState(false);
  return (
    <article className="card">
      <div className="flex justify-between gap-3"><h3 className="font-bold">{x.title}</h3><b>{inr(x.amount)}</b></div>
      <p className="text-sm text-slate-500">{x.paidBy.name} paid on {date(x.createdAt)} in {group.name}</p>
      {x.description && <p className="text-sm">{x.description}</p>}
      <p className="mt-2 text-sm">{x.splitDetails.map((s) => `${s.user.name}: ${inr(s.share)}`).join(', ')}</p>
      {[x.createdBy._id, group.createdBy].includes(user._id) && (
        <button disabled={busy} onClick={confirm ? remove : () => setConfirm(true)} className="mt-2 flex gap-1 text-sm text-rose-600"><Trash2 size={16} />{confirm ? 'Confirm delete' : 'Delete'}</button>
      )}
    </article>
  );
}

export function ExpenseFeed({ groups }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState('All');
  const items = groups.flatMap((g) => g.expenses.map((x) => [x, g]))
    .filter(([x]) => filter === 'All' || (filter === 'Paid by me' ? x.paidBy._id === user._id : x.paidBy._id === user._id || x.participants.some((p) => p._id === user._id)))
    .sort(([a], [b]) => b.createdAt.localeCompare(a.createdAt));
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">{['All', 'Paid by me', 'Involving me'].map((f) => <button key={f} onClick={() => setFilter(f)} className={`btn ${f === filter ? '' : 'btn-alt'}`}>{f}</button>)}</div>
      {items.length ? items.map(([x, g]) => <ExpenseCard key={x._id} expense={x} group={g} />) : <EmptyState>No expenses to show. Add one from the dashboard or a group.</EmptyState>}
    </section>
  );
}

export function Suggestions({ group }) {
  const { user } = useAuth();
  const [payment, setPayment] = useState(null);
  return (
    <div className="card space-y-3">
      <h3 className="font-bold">Who owes whom in {group.name}</h3>
      {!group.suggestions.length && <p className="text-slate-500">Everyone is settled.</p>}
      {group.suggestions.map((p) => (
        <div key={p.from._id + p.to._id} className="flex items-center justify-between gap-2">
          <span>{p.from.name} owes {p.to.name} <b>{inr(p.amount)}</b></span>
          {[p.from._id, p.to._id].includes(user._id) && <button className="btn" onClick={() => setPayment(p)}>Settle up</button>}
        </div>
      ))}
      {payment && <SettleUpModal groupId={group._id} payment={payment} onClose={() => setPayment(null)} />}
    </div>
  );
}

export function History({ groups, limit }) {
  const items = groups.flatMap((g) => g.settlements.map((s) => ({ ...s, group: g.name }))).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  if (!items.length) return <EmptyState>No settlements yet.</EmptyState>;
  return <ul className="card divide-y divide-slate-100">{items.map((s) => <li key={s._id} className="flex justify-between gap-3 py-2"><span>{s.sender.name} paid {s.receiver.name}<small className="block text-slate-500">{s.group}, {date(s.createdAt)}</small></span><b>{inr(s.amount)}</b></li>)}</ul>;
}
