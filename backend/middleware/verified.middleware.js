// Blocks organizers until an admin has verified their account.
module.exports = (req, res, next) => {
  if (!req.user?.verified) {
    return res.status(403).json({ message: 'Your organizer account is waiting for admin approval' });
  }
  next();
};
