const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/expenseController');
const { validate } = require('../middleware/errorMiddleware');

router.use(require('../middleware/authMiddleware'));
router.post('/',
  body(['groupId', 'paidBy']).isString().isMongoId(),
  body('title').isString().trim().isLength({ min: 1, max: 100 }),
  body('description').optional().isString().isLength({ max: 500 }),
  body('amount').isFloat({ min: 0.01, max: 10000000 }),
  body('participants').isArray({ min: 1, max: 100 }).bail()
    .custom((ids) => ids.every((i) => typeof i === 'string' && /^[a-f\d]{24}$/.test(i)) && new Set(ids).size === ids.length)
    .withMessage('Participants must be unique user IDs'),
  validate, c.create);
router.get('/group/:groupId', param('groupId').isMongoId(), validate, c.listByGroup);
router.get('/:expenseId', param('expenseId').isMongoId(), validate, c.get);
router.delete('/:expenseId', param('expenseId').isMongoId(), validate, c.remove);
module.exports = router;
