const { validationResult } = require('express-validator');

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  res.status(400).json({ message: 'Validation failed', errors: result.array().map((e) => ({ field: e.path, message: e.msg })) });
};
const notFound = (req, res, next) => next(new HttpError(404, 'Route not found'));
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.code === 11000) { status = 409; message = 'That value already exists'; }
  if (err.name === 'CastError' || err.name === 'ValidationError') status = 400;
  if (status >= 500) { console.error(err); message = 'Server error'; }
  res.status(status).json({ message });
};
module.exports = { HttpError, validate, notFound, errorHandler };
