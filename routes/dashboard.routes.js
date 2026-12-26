const router = require('express').Router();
const dashboard = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

router.get('/summary', authenticate, dashboard.summary);

module.exports = { prefix: '/api/dashboard', router };
