// All arithmetic is in integer paise, so floating point errors cannot accumulate.
const toPaise = (rupees) => Math.round(Number(rupees) * 100);
const toRupees = (paise) => paise / 100;

// Leftover paise go one each to the first participants: 100 / 3 = 33.34, 33.33, 33.33
function splitEqually(amount, userIds) {
  const total = toPaise(amount);
  const base = Math.floor(total / userIds.length);
  const extra = total % userIds.length;
  return userIds.map((user, i) => ({ user, share: toRupees(base + (i < extra ? 1 : 0)) }));
}

// Positive = should receive, negative = owes.
function calculateNet(expenses, settlements, memberIds = []) {
  const net = new Map(memberIds.map((id) => [String(id), 0]));
  const add = (id, paise) => net.set(String(id), (net.get(String(id)) || 0) + paise);
  for (const e of expenses) {
    add(e.paidBy, toPaise(e.amount));
    for (const s of e.splitDetails) add(s.user, -toPaise(s.share));
  }
  // Paying moves a debtor up toward zero and a creditor down toward zero.
  for (const s of settlements) {
    add(s.sender, toPaise(s.amount));
    add(s.receiver, -toPaise(s.amount));
  }
  return net;
}

// Greedy matching of largest debtor with largest creditor (at most n - 1 payments).
function suggestPayments(net) {
  const side = (sign) => [...net].filter(([, v]) => v * sign > 0)
    .map(([id, v]) => ({ id, left: Math.abs(v) })).sort((a, b) => b.left - a.left);
  const debtors = side(-1), creditors = side(1), payments = [];
  let d = 0, c = 0;
  while (d < debtors.length && c < creditors.length) {
    const paise = Math.min(debtors[d].left, creditors[c].left);
    payments.push({ from: debtors[d].id, to: creditors[c].id, amount: toRupees(paise) });
    if (!(debtors[d].left -= paise)) d++;
    if (!(creditors[c].left -= paise)) c++;
  }
  return payments;
}
module.exports = { toPaise, toRupees, splitEqually, calculateNet, suggestPayments };
