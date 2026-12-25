const User = require("../models/user.js");
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // 1. Basic input validation (values must be plain strings, never objects)
    if (![name, email, password, role].every((v) => typeof v === 'string' && v.trim())) {
      return res.status(400).json({ message: 'All fields are required: name, email, password, role' });
    }
    if (name.length > 100 || email.length > 254) {
      return res.status(400).json({ message: 'Name or email is too long' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: 'Password must be between 8 and 128 characters' });
    }

    // 2. Validate email format (basic regex check)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // 3. Role-specific email domain validation
    if (role === 'student' && !email.toLowerCase().endsWith('@aau.edu.et')) {
      return res.status(400).json({
        message: 'Students must register using an official AAU email address (@aau.edu.et)'
      });
    }

    // Optional: You can add more restrictions for organizer if needed
    // e.g. if (role === 'organizer' && !email.endsWith('@some-domain.com')) { ... }

    // 4. Check if email already exists
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // 5. Validate role is allowed
    const allowedRoles = ['student', 'organizer'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Allowed: student or organizer' });
    }

    // 6. Hash password and create user
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role // will be 'student' or 'organizer'
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Reject non-string values so they can never be used as MongoDB query operators.
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, verified: user.verified },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// The logged-in user's current details, read from the database.
exports.me = async (req, res) => {
  const user = await User.findById(req.user.id).select('name email role verified');
  res.json({ id: user._id, name: user.name, email: user.email, role: user.role, verified: user.verified === true });
};
