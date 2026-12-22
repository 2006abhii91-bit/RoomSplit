const router = require('express').Router();
const { param } = require('express-validator');
const c = require('../controllers/balanceController');
const { validate } = require('../middleware/errorMiddleware');
const id = [param('groupId').isMongoId(), validate];

router.use(require('../middleware/authMiddleware'));
router.get('/:groupId', id, c.all);
router.get('/:groupId/me', id, c.me);
router.get('/:groupId/suggestions', id, c.suggestions);
module.exports = router;
