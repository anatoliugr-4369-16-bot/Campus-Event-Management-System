const EventRegistration = require('../models/EventRegistration');
const Event = require('../models/Event');

exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event || event.status !== 'approved')
      return res.status(404).json({ message: 'Event not found' });

    const already = await EventRegistration.findOne({ event: event._id, user: req.user.id });
    if (already) return res.status(400).json({ message: 'Already registered' });

    if (event.capacity > 0) {
      const taken = await EventRegistration.countDocuments({ event: event._id });
      if (taken >= event.capacity)
        return res.status(400).json({ message: 'This event is full' });
    }

    await EventRegistration.create({
      event: req.params.eventId,
      user: req.user.id,
    });
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'Already registered' });
    res.status(500).json({ message: err.message });
  }
};

exports.getMyRegistrations = async (req, res) => {
  const registrations = await EventRegistration.find({ user: req.user.id })
    .populate('event');
  res.json(registrations);
};
