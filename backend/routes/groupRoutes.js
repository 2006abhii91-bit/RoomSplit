const router = require('express').Router();
const { body, param } = require('express-validator');
const c = require('../controllers/groupController');
const { validate } = require('../middleware/errorMiddleware');
const id = (name) => param(name).isMongoId();

router.use(require('../middleware/authMiddleware'));
router.post('/', body('name').isString().trim().isLength({ min: 2, max: 60 }), validate, c.create);
router.get('/', c.list);
router.post('/join', body('inviteCode').isString().trim().notEmpty(), validate, c.join);
router.get('/:groupId', id('groupId'), validate, c.get);
router.get('/:groupId/members', id('groupId'), validate, c.members);
router.delete('/:groupId/members/:userId', id('groupId'), id('userId'), validate, c.removeMember);
module.exports = router;
