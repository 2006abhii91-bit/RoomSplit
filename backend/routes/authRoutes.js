const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');
const { validate } = require('../middleware/errorMiddleware');
const email = body('email').isString().trim().isEmail().toLowerCase();

router.post('/register', body('name').isString().trim().isLength({ min: 2, max: 60 }), email,
  body('password').isString().isLength({ min: 8, max: 72 }).withMessage('Use 8-72 characters'), validate, c.register);
router.post('/login', email, body('password').isString().notEmpty(), validate, c.login);
router.get('/me', auth, c.me);
module.exports = router;
