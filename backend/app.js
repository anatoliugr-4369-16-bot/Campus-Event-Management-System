const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();
require("./config/env").validateEnv();
const path = require("path");


const { apiLimiter } = require("./middleware/rateLimit.middleware");
const { notFound, errorHandler } = require("./middleware/error.middleware");
const connectDB = require("./config/db");

const app = express();

// Secure HTTP headers. Uploaded images are shown by the frontend on another origin,
// so they must be allowed to load cross-origin.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// Only our own frontend may call the API from a browser.
// Set CORS_ORIGIN (comma-separated) in .env when you deploy the frontend.
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins }));
// Behind a reverse proxy (Render, Railway, nginx...) set TRUST_PROXY=1 so limits use the real client IP.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

app.use(express.json({ limit: '100kb' }));
app.use('/api', apiLimiter);

connectDB();

app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
const eventRoutes = require('./routes/event.routes');
app.use('/api/events', eventRoutes);

const registrationRoutes = require('./routes/registration.routes');
app.use('/api/registrations', registrationRoutes);

const adminRoutes = require('./routes/admin.routes');
app.use('/api/admin', adminRoutes);

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const feedbackRoutes = require('./routes/feedback.routes');
app.use('/api', feedbackRoutes);

// Must come after all routes
app.use(notFound);
app.use(errorHandler);
