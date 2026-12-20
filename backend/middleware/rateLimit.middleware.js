const { rateLimit } = require('express-rate-limit');

const tooMany = (message) => ({ message });

// Whole API: generous, stops runaway scripts.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Too many requests, please slow down.'),
});

// Login and registration: strict, makes password guessing impractical.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 20, // override only for automated tests
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Too many attempts. Please try again in 15 minutes.'),
});

module.exports = { apiLimiter, authLimiter };
