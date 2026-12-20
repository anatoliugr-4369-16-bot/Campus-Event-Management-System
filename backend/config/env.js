// Fails fast with a clear message when required settings are missing or weak.
function validateEnv() {
  const missing = ['MONGO_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
  if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}. See backend/.env.example`);
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    const hint = "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"";
    if (process.env.NODE_ENV === 'production') {
      console.error(`JWT_SECRET must be at least 32 characters in production. ${hint}`);
      process.exit(1);
    }
    console.warn(`Warning: JWT_SECRET is shorter than 32 characters. ${hint}`);
  }
}

module.exports = { validateEnv };
