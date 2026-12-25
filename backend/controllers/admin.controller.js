const User = require('../models/user');
const Event = require('../models/Event');

// Get all users
exports.getAllUsers = async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
};

// Update user role
exports.updateUserRole = async (req, res) => {
  const { role } = req.body;
  const allowed = ['admin', 'organizer', 'student'];

  if (typeof role !== 'string' || !allowed.includes(role))
    return res.status(400).json({ message: 'Invalid role' });

  // An admin cannot change their own role (prevents locking everyone out by accident)
  if (req.params.userId === req.user.id)
    return res.status(400).json({ message: 'You cannot change your own role' });

  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { role, verified: false }, // a new role never carries over an old verification
    { new: true }
  ).select('-password');

  if (!user)
    return res.status(404).json({ message: 'User not found' });

  res.json(user);
};

// Approve an organizer, or take the approval away
exports.setOrganizerVerified = async (req, res) => {
  const { verified } = req.body || {};
  if (typeof verified !== 'boolean')
    return res.status(400).json({ message: 'verified must be true or false' });

  const user = await User.findOne({ _id: req.params.userId, role: 'organizer' }).select('-password');
  if (user) {
    user.verified = verified;
    await user.save();
  }

  if (!user)
    return res.status(404).json({ message: 'Organizer not found' });

  res.json(user);
};

// Admin dashboard stats
exports.getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const pendingEvents = await Event.countDocuments({ status: 'pending' });
    const approvedEvents = await Event.countDocuments({ status: 'approved' });
    const rejectedEvents = await Event.countDocuments({ status: 'rejected' });

    const pendingOrganizers = await User.countDocuments({ role: 'organizer', verified: { $ne: true } });

    res.json({
      pendingOrganizers,
      totalUsers,
      totalEvents,
      pendingEvents,
      approvedEvents,
      rejectedEvents,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admin stats' });
  }
};
