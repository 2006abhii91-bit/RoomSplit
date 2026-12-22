const crypto = require('crypto');
const mongoose = require('mongoose');
const Group = require('../models/Group');
const { HttpError } = require('../middleware/errorMiddleware');
const { requireMember, lockGroup, getNet } = require('../utils/ledger');

exports.create = async (req, res) => {
  const group = await Group.create({
    name: req.body.name, createdBy: req.user._id, members: [req.user._id],
    inviteCode: crypto.randomBytes(5).toString('hex').toUpperCase(),
  });
  res.status(201).json({ group });
};
exports.list = async (req, res) => res.json({ groups: await Group.find({ members: req.user._id }).sort('-createdAt') });
exports.get = async (req, res) => {
  const group = await requireMember(req.params.groupId, req.user._id);
  res.json({ group: await group.populate('members', 'name email') });
};
exports.members = async (req, res) => {
  const group = await requireMember(req.params.groupId, req.user._id);
  res.json({ members: (await group.populate('members', 'name email')).members });
};
exports.join = async (req, res) => {
  const inviteCode = req.body.inviteCode.toUpperCase();
  // Atomic: the $ne filter prevents duplicate membership even on double clicks.
  const group = await Group.findOneAndUpdate(
    { inviteCode, members: { $ne: req.user._id } },
    { $addToSet: { members: req.user._id }, $inc: { ledgerVersion: 1 } }, { new: true });
  if (group) return res.json({ group });
  if (await Group.exists({ inviteCode })) throw new HttpError(409, 'You are already a member');
  throw new HttpError(404, 'Invalid invitation code');
};
exports.removeMember = async (req, res) => {
  await mongoose.connection.transaction(async (session) => {
    const group = await lockGroup(req.params.groupId, req.user._id, session);
    const { userId } = req.params;
    if (!group.createdBy.equals(req.user._id)) throw new HttpError(403, 'Only the group creator can remove members');
    if (group.createdBy.equals(userId)) throw new HttpError(400, 'The creator cannot be removed');
    if (!group.members.some((m) => m.equals(userId))) throw new HttpError(404, 'Member not found');
    const { net } = await getNet(group, session);
    if (net.get(userId)) throw new HttpError(409, 'Member must settle up before removal');
    group.members.pull(userId);
    await group.save({ session });
  });
  res.json({ message: 'Member removed' });
};
