const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { HttpError } = require('./errorMiddleware');

module.exports = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Not authorized');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw new HttpError(401, 'Invalid or expired token'); }
  req.user = await User.findById(payload.id);
  if (!req.user) throw new HttpError(401, 'User no longer exists');
  next();
};
