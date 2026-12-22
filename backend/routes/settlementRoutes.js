const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/settlementController');
const { validate } = require('../middleware/errorMiddleware');

router.use(require('../middleware/authMiddleware'));
router.post('/', body(['groupId', 'sender', 'receiver']).isString().isMongoId(),
  body('amount').isFloat({ min: 0.01 }), validate, c.create);
router.get('/group/:groupId', param('groupId').isMongoId(), validate, c.history);
module.exports = router;
