const router = require('express').Router();
const device = require('../controllers/deviceController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', device.list);
router.get('/search', device.search);
router.get('/:id', device.getById);
router.post('/', device.create);
router.put('/:id', device.update);
router.delete('/:id', device.remove);

module.exports = { prefix: '/api/devices', router };
