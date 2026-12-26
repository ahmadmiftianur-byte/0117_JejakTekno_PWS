const router = require('express').Router();
const warranty = require('../controllers/warrantyController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', warranty.list);
router.get('/search', warranty.search);
router.get('/:id', warranty.getById);
router.post('/', warranty.create);
router.put('/:id', warranty.update);
router.delete('/:id', warranty.remove);

module.exports = { prefix: '/api/warranties', router };
