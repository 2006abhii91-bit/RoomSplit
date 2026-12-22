const { Schema, model } = require('mongoose');
const user = { type: Schema.Types.ObjectId, ref: 'User', required: true };
module.exports = model('Settlement', new Schema({
  groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  sender: user,
  receiver: user,
  amount: { type: Number, required: true, min: 0.01 },
}, { timestamps: { createdAt: true, updatedAt: false } }));
