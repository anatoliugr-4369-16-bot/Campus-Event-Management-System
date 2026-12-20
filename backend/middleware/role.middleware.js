// Allows the request through only if the logged-in user has the required role.
module.exports = (requiredRole) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized - authentication required' });
  }
  if (req.user.role !== requiredRole) {
    return res.status(403).json({ message: `Access denied - requires ${requiredRole} role` });
  }
  next();
};
