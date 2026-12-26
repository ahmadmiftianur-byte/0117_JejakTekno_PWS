const router = require('express').Router();
const category = require('../controllers/categoryController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', category.list);
router.get('/search', category.search);
router.get('/:id', category.getById);
router.post('/', authenticate, requireRole('admin'), category.create);
router.put('/:id', authenticate, requireRole('admin'), category.update);
router.delete('/:id', authenticate, requireRole('admin'), category.remove);

module.exports = { prefix: '/api/categories', router };
