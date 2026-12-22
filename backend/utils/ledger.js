const Group = require('../models/Group');
const Expense = require('../models/Expense');
const Settlement = require('../models/Settlement');
const { HttpError } = require('../middleware/errorMiddleware');
const { calculateNet } = require('./balanceCalculator');

const denied = () => new HttpError(403, 'Group not found or you are not a member');

async function requireMember(groupId, userId) {
  const group = await Group.findOne({ _id: groupId, members: userId });
  if (!group) throw denied();
  return group;
}
// Writing to the group makes concurrent money transactions conflict and retry,
// so two settlements cannot both spend the same debt.
async function lockGroup(groupId, userId, session) {
  const group = await Group.findOneAndUpdate({ _id: groupId, members: userId }, { $inc: { ledgerVersion: 1 } }, { session, new: true });
  if (!group) throw denied();
  return group;
}
// Balances are never stored; always derived from the records.
async function getNet(group, session = null) {
  // Sequential on purpose: parallel operations are unsafe inside a transaction.
  const expenses = await Expense.find({ groupId: group._id }).session(session).lean();
  const settlements = await Settlement.find({ groupId: group._id }).session(session).lean();
  return { expenses, net: calculateNet(expenses, settlements, group.members) };
}
module.exports = { requireMember, lockGroup, getNet };
