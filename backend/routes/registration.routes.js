const express = require('express');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const validateId = require('../middleware/validateObjectId.middleware');
const {
  registerForEvent,
  getMyRegistrations,
} = require('../controllers/registration.controller');

const router = express.Router();

router.post('/:eventId', auth, role('student'), validateId('eventId'), registerForEvent);
router.get('/me', auth, getMyRegistrations);

module.exports = router;
