const router = require('express').Router();
const center = require('../controllers/serviceCenterController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', center.list);
router.get('/search', center.search);
router.get('/:id', center.getById);
router.post('/', authenticate, requireRole('admin'), center.create);
router.put('/:id', authenticate, requireRole('admin'), center.update);
router.delete('/:id', authenticate, requireRole('admin'), center.remove);

module.exports = { prefix: '/api/service-centers', router };
