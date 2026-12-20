const mongoose = require('mongoose');

// Rejects malformed ids early with a clean 400 instead of a database error.
module.exports = (...paramNames) => (req, res, next) => {
  for (const name of paramNames) {
    if (!mongoose.isValidObjectId(req.params[name]) || String(req.params[name]).length !== 24) {
      return res.status(400).json({ message: 'Invalid id' });
    }
  }
  next();
};
