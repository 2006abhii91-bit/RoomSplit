import { useState } from 'react';
import { toast } from 'react-toastify';
import { X, Loader2 } from 'lucide-react';

export const Loader = () => <Loader2 aria-label="Loading" className="mx-auto my-16 animate-spin text-indigo-600" />;
export const EmptyState = ({ children }) => <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">{children}</p>;
export const BalanceCard = ({ label, value, tone = 'text-slate-900' }) => (
  <div className="card"><p className="text-sm text-slate-500">{label}</p><p className={`mt-1 text-3xl font-bold tabular-nums ${tone}`}>{value}</p></div>
);
export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-30 overflow-y-auto bg-slate-900/50 p-4">
    <div role="dialog" aria-modal="true" aria-label={title} className="card mx-auto my-8 w-full max-w-md">
      <div className="mb-4 flex justify-between"><h2 className="text-lg font-bold">{title}</h2><button onClick={onClose} aria-label="Close"><X /></button></div>
      {children}
    </div>
  </div>
);
// Shared submit handling: loading state, toasts, double-click protection.
export function useSubmit(action, success, after) {
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e?.preventDefault();
    setBusy(true);
    try { await action(); if (success) toast.success(success); await after?.(); }
    catch (err) { toast.error(err.message); }
    finally { setBusy(false); }
  };
  return [submit, busy];
}
