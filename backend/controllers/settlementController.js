const mongoose = require('mongoose');
const Settlement = require('../models/Settlement');
const { HttpError } = require('../middleware/errorMiddleware');
const { requireMember, lockGroup, getNet } = require('../utils/ledger');
const { toPaise, toRupees } = require('../utils/balanceCalculator');

exports.create = async (req, res) => {
  const { groupId, sender, receiver } = req.body;
  const paise = toPaise(req.body.amount);
  if (sender === receiver) throw new HttpError(400, 'Sender and receiver must differ');
  if (![sender, receiver].includes(req.user.id)) throw new HttpError(403, 'You can only record your own settlements');
  let settlement;
  await mongoose.connection.transaction(async (session) => {
    const group = await lockGroup(groupId, req.user._id, session);
    const { net } = await getNet(group, session);
    const max = Math.min(-(net.get(sender) || 0), net.get(receiver) || 0);
    if (max <= 0) throw new HttpError(400, 'Sender does not owe this receiver');
    if (paise > max) throw new HttpError(400, `Amount exceeds outstanding debt of ₹${toRupees(max)}`);
    [settlement] = await Settlement.create([{ groupId, sender, receiver, amount: toRupees(paise) }], { session });
  });
  res.status(201).json({ settlement });
};
exports.history = async (req, res) => {
  await requireMember(req.params.groupId, req.user._id);
  res.json({ settlements: await Settlement.find({ groupId: req.params.groupId }).sort('-createdAt').populate('sender receiver', 'name') });
};
