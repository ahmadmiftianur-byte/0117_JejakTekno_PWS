const router = require('express').Router();
const account = require('../controllers/accountController');
const { authenticate } = require('../middleware/auth');

router.get('/me', authenticate, account.currentUser);

module.exports = { prefix: '/api/account', router };
