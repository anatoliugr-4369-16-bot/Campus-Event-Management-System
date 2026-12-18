// Creates (or updates) an admin account. Admins cannot self-register.
// Usage (PowerShell):
//   $env:ADMIN_EMAIL="admin@aau.edu.et"; $env:ADMIN_PASSWORD="ChangeMe123"; node scripts/seedAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

(async () => {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD first.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const hashed = await bcrypt.hash(password, 10);
  await User.findOneAndUpdate(
    { email },
    { name: process.env.ADMIN_NAME || 'Admin', email, password: hashed, role: 'admin' },
    { upsert: true, new: true }
  );
  console.log(`Admin ready: ${email}`);
  await mongoose.disconnect();
})();
