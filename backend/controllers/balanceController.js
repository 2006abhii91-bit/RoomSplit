const User = require('../models/User');
const { requireMember, getNet } = require('../utils/ledger');
const { suggestPayments, toPaise, toRupees } = require('../utils/balanceCalculator');

async function load(req) {
  const group = await requireMember(req.params.groupId, req.user._id);
  const { expenses, net } = await getNet(group);
  const users = await User.find({ _id: { $in: [...net.keys()] } }, 'name');
  const byId = new Map(users.map((u) => [u.id, { _id: u.id, name: u.name }]));
  const suggestions = suggestPayments(net).map((p) => ({ from: byId.get(p.from), to: byId.get(p.to), amount: p.amount }));
  const mine = net.get(req.user.id) || 0;
  return {
    balances: [...net].map(([id, v]) => ({ user: byId.get(id), balance: toRupees(v) })),
    me: { balance: toRupees(mine), youOwe: toRupees(Math.max(-mine, 0)), owedToYou: toRupees(Math.max(mine, 0)) },
    suggestions,
    summary: {
      totalExpenses: toRupees(expenses.reduce((sum, e) => sum + toPaise(e.amount), 0)),
      expenseCount: expenses.length,
      totalOutstanding: toRupees([...net.values()].reduce((sum, v) => sum + Math.max(v, 0), 0)),
    },
  };
}
exports.all = async (req, res) => res.json(await load(req));
exports.me = async (req, res) => {
  const { me, suggestions } = await load(req);
  res.json({ ...me, payments: suggestions.filter((p) => [p.from._id, p.to._id].includes(req.user.id)) });
};
exports.suggestions = async (req, res) => res.json({ suggestions: (await load(req)).suggestions });
