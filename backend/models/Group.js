const { Schema, model } = require('mongoose');
const user = { type: Schema.Types.ObjectId, ref: 'User', required: true };
module.exports = model('Group', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  createdBy: user,
  members: [user],
  inviteCode: { type: String, required: true, unique: true },
  ledgerVersion: { type: Number, default: 0 }, // bumped to serialise money writes
}, { timestamps: { createdAt: true, updatedAt: false } }));
