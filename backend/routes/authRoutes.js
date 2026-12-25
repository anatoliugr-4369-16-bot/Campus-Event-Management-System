const express = require('express');
const auth = require('../middleware/auth.middleware');
const { register, login, me } = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimit.middleware');

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', auth, me);

module.exports = router;
