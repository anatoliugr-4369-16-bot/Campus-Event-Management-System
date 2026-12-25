const jwt = require('jsonwebtoken');
const User = require('../models/user');

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' });

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  // Always use the role stored in the database, not the one baked into the token,
  // so a deleted user or a role change takes effect immediately.
  const user = await User.findById(decoded.id).select('role verified');
  if (!user) return res.status(401).json({ message: 'Invalid token' });

  req.user = { id: String(user._id), role: user.role, verified: user.verified === true };
  next();
};
