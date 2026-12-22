const { Schema, model } = require('mongoose');
const schema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
}, { timestamps: { createdAt: true, updatedAt: false } });
schema.set('toJSON', { transform: (doc, ret) => { delete ret.password; delete ret.__v; return ret; } });
module.exports = model('User', schema);
