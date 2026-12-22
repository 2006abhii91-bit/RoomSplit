import { useState } from 'react';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { inr, split } from '../utils/money';
import { Modal, useSubmit } from './ui';

// kind: "create" or "join"
export function GroupModal({ kind, onClose }) {
  const { reload } = useApp();
  const [value, setValue] = useState('');
  const create = kind === 'create';
  const [submit, busy] = useSubmit(() => api.post(create ? '/groups' : '/groups/join', create ? { name: value } : { inviteCode: value }),
    create ? 'Group created' : 'Joined group', async () => { await reload(); onClose(); });
  return (
    <Modal title={create ? 'Create group' : 'Join group'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" required minLength={2} maxLength={60} autoFocus placeholder={create ? 'Group name' : 'Invitation code'} value={value} onChange={(e) => setValue(e.target.value)} />
        <button className="btn w-full" disabled={busy}>{create ? 'Create group' : 'Join group'}</button>
      </form>
    </Modal>
  );
}

export function AddExpenseModal({ groupId, onClose }) {
  const { groups, reload } = useApp();
  const { user } = useAuth();
  const [gid, setGid] = useState(groupId || groups[0]._id);
  const group = groups.find((g) => g._id === gid);
  const [f, setF] = useState({ title: '', description: '', amount: '', paidBy: user._id });
  const [excluded, setExcluded] = useState([]);
  const chosen = group.members.filter((m) => !excluded.includes(m._id));
  const shares = split(Number(f.amount), chosen.length);
  const field = (name) => ({ className: 'input', value: f[name], onChange: (e) => setF({ ...f, [name]: e.target.value }) });
  const [submit, busy] = useSubmit(() => api.post('/expenses', { ...f, amount: Number(f.amount), groupId: gid, participants: chosen.map((m) => m._id) }),
    'Expense added', async () => { await reload(); onClose(); });
  return (
    <Modal title="Add expense" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {!groupId && <select className="input" aria-label="Group" value={gid} onChange={(e) => { setGid(e.target.value); setExcluded([]); setF({ ...f, paidBy: user._id }); }}>{groups.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}</select>}
        <input {...field('title')} required maxLength={100} placeholder="Title" />
        <input {...field('description')} maxLength={500} placeholder="Description (optional)" />
        <input {...field('amount')} required type="number" min="0.01" step="0.01" placeholder="Amount (₹)" />
        <label className="block text-sm">Paid by<select {...field('paidBy')}>{group.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</select></label>
        <fieldset><legend className="text-sm">Split between</legend>
          {group.members.map((m) => {
            const i = chosen.indexOf(m);
            return <label key={m._id} className="flex justify-between py-1"><span><input type="checkbox" checked={i >= 0} onChange={() => setExcluded(i >= 0 ? [...excluded, m._id] : excluded.filter((x) => x !== m._id))} /> {m.name}</span><b>{inr(i >= 0 ? shares[i] : 0)}</b></label>;
          })}
        </fieldset>
        <button className="btn w-full" disabled={busy || !chosen.length}>Add expense</button>
      </form>
    </Modal>
  );
}

export function SettleUpModal({ groupId, payment, onClose }) {
  const { reload } = useApp();
  const [amount, setAmount] = useState(payment.amount);
  const [submit, busy] = useSubmit(() => api.post('/settlements', { groupId, sender: payment.from._id, receiver: payment.to._id, amount: Number(amount) }),
    'Payment recorded', async () => { await reload(); onClose(); });
  return (
    <Modal title="Settle up" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p><b>{payment.from.name}</b> pays <b>{payment.to.name}</b></p>
        <label className="block text-sm">Amount (up to {inr(payment.amount)})<input className="input" type="number" required min="0.01" max={payment.amount} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <button className="btn w-full" disabled={busy}>Record payment of {inr(Number(amount))}</button>
      </form>
    </Modal>
  );
}
