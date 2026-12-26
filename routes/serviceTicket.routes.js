const router = require('express').Router();
const ticket = require('../controllers/serviceTicketController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ticket.list);
router.get('/search', ticket.search);
router.get('/:id', ticket.getById);
router.post('/', ticket.create);
router.put('/:id', ticket.update);
router.delete('/:id', ticket.remove);

module.exports = { prefix: '/api/service-tickets', router };
