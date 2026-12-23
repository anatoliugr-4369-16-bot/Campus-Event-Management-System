// Adds sample events so a new database is not empty. Safe to run more than once.
// Usage (from the backend folder): node scripts/seedEvents.js
require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const Event = require('../models/Event');

const ASSETS = path.join(__dirname, '..', '..', 'frontend', 'src', 'assets');
const UPLOADS = path.join(__dirname, '..', 'uploads', 'events');

// [title, category, days from today, hour, location, capacity, image, description]
const events = [
  ['AI & Machine Learning Workshop', 'Workshop', 14, 14, 'Tech Lab, Building A', 50, '2633a0ee6be8aaa93fd719863238726659dab06b',
    'Learn the fundamentals of AI and machine learning with hands-on projects and expert guidance.'],
  ['Business Leadership Seminar', 'Seminar', 18, 10, 'Conference Hall, Main Building', 100, '4a1ac4149d558fe3a4353f39cb626eee2022c633',
    'Industry leaders share insights on modern business strategies and leadership skills.'],
  ['Creative Arts Workshop', 'Workshop', 22, 15, 'Art Studio, Building C', 30, '7ea34c0abc2f5e99af66b08aa95722f462d7a032',
    'Explore various art forms including painting, sketching, and digital art with professional artists.'],
  ['Annual Coding Competition', 'Competition', 27, 9, 'Computer Lab, Building A', 75, '2633a0ee6be8aaa93fd719863238726659dab06b',
    'Test your programming skills in this exciting competition with amazing prizes.'],
  ['Music & Cultural Festival', 'Cultural', 33, 16, 'University Auditorium', 200, '78775c6ae7eda49d52ed21b05011ac49e1d637bd',
    'Celebrate diversity with performances, music, dance, and cultural exhibitions.'],
  ['Inter-Department Sports Meet', 'Sports', 40, 8, 'Sports Complex', 150, '41807ca0270744c90909f69180b3b885671b8529',
    'Compete in various sports including basketball, soccer, and track events.'],
];

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  // Owner of the sample events. Its password is random and never shown, so nobody can log in as it.
  const email = 'sample-events@example.com';
  let owner = await User.findOne({ email });
  if (!owner) {
    const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    owner = await User.create({ name: 'NU Events', email, password, role: 'organizer' });
  }

  fs.mkdirSync(UPLOADS, { recursive: true });
  let added = 0;
  for (const [title, category, days, hour, location, capacity, asset, description] of events) {
    if (await Event.findOne({ title, createdBy: owner._id })) continue;

    const file = `sample-${asset}.png`;
    fs.copyFileSync(path.join(ASSETS, `${asset}.png`), path.join(UPLOADS, file));

    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);

    await Event.create({
      title, category, date, location, capacity, description,
      image: `/uploads/events/${file}`,
      createdBy: owner._id,
      status: 'approved',
    });
    added += 1;
  }
  console.log(`Sample events added: ${added}`);
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
