const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError } = require('../middleware/errorMiddleware');

const respond = (res, status, user) => res.status(status).json({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }),
  user,
});
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw new HttpError(409, 'Email already registered');
  respond(res, 201, await User.create({ name, email, password: await bcrypt.hash(password, 12) }));
};
exports.login = async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw new HttpError(401, 'Invalid email or password');
  respond(res, 200, user);
};
exports.me = (req, res) => res.json({ user: req.user });
