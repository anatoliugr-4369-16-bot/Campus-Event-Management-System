const express = require('express');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validateId = require('../middleware/validateObjectId.middleware');
const {
  getAllUsers,
  updateUserRole,
  getAdminStats,
  setOrganizerVerified,
} = require('../controllers/admin.controller');

const{
  getAnalytics
}= require('../controllers/event.controller');

const router = express.Router();

router.get('/users', auth, role('admin'), getAllUsers);
router.put('/users/:userId/role', auth, role('admin'), validateId('userId'), updateUserRole);
router.patch('/organizers/:userId/verify', auth, role('admin'), validateId('userId'), setOrganizerVerified);
router.get('/stats', auth, role('admin'), getAdminStats);
router.get('/events/analytics', auth, role('admin'), getAnalytics);


module.exports = router;
