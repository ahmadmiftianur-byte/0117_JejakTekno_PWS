const router = require('express').Router();
const auth = require('../controllers/authController');
const { authRateLimit } = require('../middleware/security');

router.post('/register', authRateLimit, auth.register);
router.post('/login', authRateLimit, auth.login);
router.post('/refresh', authRateLimit, auth.refresh);
router.post('/logout', auth.logout);

module.exports = { prefix: '/api/auth', router };
