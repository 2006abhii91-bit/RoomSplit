const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const { HttpError } = require('../middleware/errorMiddleware');
const { requireMember, lockGroup } = require('../utils/ledger');
const { splitEqually, toPaise, toRupees } = require('../utils/balanceCalculator');

const people = [{ path: 'paidBy participants splitDetails.user createdBy', select: 'name email' }];
const isMember = (group, id) => group.members.some((m) => m.equals(id));

exports.create = async (req, res) => {
  const { groupId, title, description, paidBy, participants } = req.body;
  const amount = toRupees(toPaise(req.body.amount));
  if (toPaise(amount) < participants.length) throw new HttpError(400, 'Amount is too small to split');
  let expense;
  await mongoose.connection.transaction(async (session) => {
    const group = await lockGroup(groupId, req.user._id, session);
    if (![paidBy, ...participants].every((id) => isMember(group, id))) throw new HttpError(400, 'Payer and participants must be group members');
    [expense] = await Expense.create([{ groupId, title, description, amount, paidBy, participants,
      splitDetails: splitEqually(amount, participants), createdBy: req.user._id }], { session });
  });
  res.status(201).json({ expense: await expense.populate(people) });
};
exports.listByGroup = async (req, res) => {
  await requireMember(req.params.groupId, req.user._id);
  res.json({ expenses: await Expense.find({ groupId: req.params.groupId }).sort('-createdAt').populate(people) });
};
const findExpense = async (id, session = null) => {
  const expense = await Expense.findById(id).session(session);
  if (!expense) throw new HttpError(404, 'Expense not found');
  return expense;
};
exports.get = async (req, res) => {
  const expense = await findExpense(req.params.expenseId);
  await requireMember(expense.groupId, req.user._id);
  res.json({ expense: await expense.populate(people) });
};
exports.remove = async (req, res) => {
  await mongoose.connection.transaction(async (session) => {
    const expense = await findExpense(req.params.expenseId, session);
    const group = await lockGroup(expense.groupId, req.user._id, session);
    if (![expense.createdBy, group.createdBy].some((id) => id.equals(req.user._id))) throw new HttpError(403, 'Only the expense or group creator can delete this');
    // Otherwise a removed member would be left with an unsettleable balance.
    if (![expense.paidBy, ...expense.participants].every((id) => isMember(group, id))) throw new HttpError(409, 'Expense involves a former member');
    await expense.deleteOne({ session });
  });
  res.json({ message: 'Expense deleted' });
};
