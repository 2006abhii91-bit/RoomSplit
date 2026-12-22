const { Schema, model } = require('mongoose');
const user = { type: Schema.Types.ObjectId, ref: 'User', required: true };
module.exports = model('Expense', new Schema({
  groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  amount: { type: Number, required: true, min: 0.01 },
  paidBy: user,
  participants: [user],
  splitDetails: [{ _id: false, user, share: { type: Number, required: true } }],
  createdBy: user,
}, { timestamps: { createdAt: true, updatedAt: false } }));
