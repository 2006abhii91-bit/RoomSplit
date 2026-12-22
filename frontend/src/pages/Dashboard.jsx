import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AddExpenseModal } from '../components/Modals';
import { GroupCard, ExpenseFeed, History } from '../components/Lists';
import { BalanceCard } from '../components/ui';
import { inr, sum } from '../utils/money';
import Groups from './Groups';

export default function Dashboard() {
  const { groups } = useApp();
  const [add, setAdd] = useState(false);
  if (!groups.length) return <Groups />;
  const recent = groups.flatMap((g) => g.expenses.map((x) => ({ ...g, expenses: [x] })))
    .sort((a, b) => b.expenses[0].createdAt.localeCompare(a.expenses[0].createdAt)).slice(0, 5);
  return (<>
    <div className="flex justify-between"><h1 className="text-2xl font-bold">Dashboard</h1><button className="btn" onClick={() => setAdd(true)}>Add expense</button></div>
    <div className="grid gap-4 sm:grid-cols-3">
      <BalanceCard label="You owe" tone="text-rose-600" value={inr(sum(groups, (g) => g.me.youOwe))} />
      <BalanceCard label="You are owed" tone="text-emerald-600" value={inr(sum(groups, (g) => g.me.owedToYou))} />
      <BalanceCard label="Total group expenses" value={inr(sum(groups, (g) => g.summary.totalExpenses))} />
    </div>
    <h2 className="font-bold">Group overview</h2>
    <div className="grid gap-4 sm:grid-cols-2">{groups.map((g) => <GroupCard key={g._id} group={g} />)}</div>
    <h2 className="font-bold">Recent transactions</h2><ExpenseFeed groups={recent} />
    <h2 className="font-bold">Recent settlements</h2><History groups={groups} limit={5} />
    {add && <AddExpenseModal onClose={() => setAdd(false)} />}
  </>);
}
