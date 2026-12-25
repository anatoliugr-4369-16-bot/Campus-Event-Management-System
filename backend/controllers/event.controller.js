const Event = require('../models/Event');

// Add these imports if not already there
const Registration = require('../models/EventRegistration'); // assuming you have this model

// Attach a `registered` count to one event or a list of events
async function withCounts(input) {
  const list = Array.isArray(input) ? input : [input];
  const ids = list.map((e) => e._id);
  const counts = await Registration.aggregate([
    { $match: { event: { $in: ids } } },
    { $group: { _id: '$event', count: { $sum: 1 } } },
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c.count]));
  const out = list.map((e) => ({ ...e.toObject(), registered: byId.get(String(e._id)) || 0 }));
  return Array.isArray(input) ? out : out[0];
}

// New analytics endpoint
exports.getAnalytics = async (req, res) => {
  try {
    // 1. Events created per month (last 12 months)
    const eventsByMonth = await Event.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 2. Top 5 events by registration count
    const topEvents = await Registration.aggregate([
      { $group: { _id: "$event", count: { $sum: 1 } } },
      { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } },
      { $unwind: "$event" },
      { $project: { title: "$event.title", count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 3. Events by status (pie chart)
    const statusBreakdown = await Event.aggregate([
  {
    $group: {
      _id: { $ifNull: ["$status", "pending"] },
      count: { $sum: 1 }
    }
  },
  {
    $project: {
      status: "$_id",
      count: 1,
      _id: 0
    }
  }
]);

    res.json({
      eventsByMonth,
      topEvents,
      statusBreakdown
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load analytics' });
  }
};
// Only these fields may be set by an organizer. Everything else (status, owner,
// rating, image path...) is controlled by the server.
const EDITABLE_FIELDS = ['title', 'description', 'date', 'location', 'category', 'capacity'];

function pickEditable(body) {
  const out = {};
  for (const key of EDITABLE_FIELDS) {
    if (typeof body[key] === 'string' || typeof body[key] === 'number') out[key] = body[key];
  }
  return out;
}

// An organizer may link to a cover image instead of uploading one. Only https links are
// accepted, and the server never downloads them.
function parseImageLink(value) {
  if (value === undefined || value === '') return { link: null };
  if (typeof value === 'string' && value.length <= 2000) {
    try {
      const url = new URL(value.trim());
      if (url.protocol === 'https:' && !url.username && !url.password) return { link: url.href };
    } catch {
      // not a URL
    }
  }
  return { error: 'Image link must be a valid https:// address' };
}

// Create Event (now supports image)
exports.createEvent = async (req, res) => {
  try {
    const { link, error } = parseImageLink(req.body.imageUrl);
    if (error) return res.status(400).json({ message: error });

    const eventData = {
      ...pickEditable(req.body),
      createdBy: req.user.id,
      status: 'pending',
    };

    // If image was uploaded
    if (req.file) {
      eventData.image = `/uploads/events/${req.file.filename}`;
    } else if (link) {
      eventData.image = link;
    }

    const event = await Event.create(eventData);
    res.status(201).json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Failed to create event' });
  }
};

// Update Event (now supports replacing image)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { link, error } = parseImageLink(req.body.imageUrl);
    if (error) return res.status(400).json({ message: error });

    // Update only the allowed fields
    Object.assign(event, pickEditable(req.body));

    // If new image uploaded → replace old one
    if (req.file) {
      event.image = `/uploads/events/${req.file.filename}`;
    } else if (link) {
      event.image = link;
    }

    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Failed to update event' });
  }
};

// Student: Approved events only
// Get All Events (Students/Public)
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'approved' })
      .sort({ date: 1 })
      .populate('createdBy', 'name email');
    res.json(await withCounts(events));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Organizer: My events
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user.id }).sort({ date: 1 });
    res.json(await withCounts(events));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Single Event
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    // Pending and rejected events are not public.
    if (!event || event.status !== 'approved') return res.status(404).json({ message: 'Event not found' });
    res.json(await withCounts(event));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update
// exports.updateEvent = async (req, res) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (!event) return res.status(404).json({ message: 'Event not found' });

//     if (event.createdBy.toString() !== req.user.id)
//       return res.status(403).json({ message: 'Not authorized' });

//     Object.assign(event, req.body);
//     await event.save();

//     res.json(event);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// Delete
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.createdBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Admin — Get Pending Events
exports.getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'pending' })
      .populate('createdBy', 'name email');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin — Approve Event
exports.approveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event)
      return res.status(404).json({ message: 'Event not found' });

    event.status = 'approved';
    await event.save();

    res.json({ message: 'Event approved' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin — Reject Event
exports.rejectEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event)
      return res.status(404).json({ message: 'Event not found' });

    event.status = 'rejected';
    await event.save();

    res.json({ message: 'Event rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Admin — Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate('createdBy', 'name email');
    res.json(await withCounts(events));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
