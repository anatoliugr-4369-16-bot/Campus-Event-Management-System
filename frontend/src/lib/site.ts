// Public project details. Override them in frontend/.env if you host your own copy.
const configured = import.meta.env.VITE_REPO_URL as string | undefined;

export const REPO_URL = (
  (configured && !configured.includes('your-username') ? configured : '') ||
  'https://github.com/anatoliugr-4369-16-bot/Campus-Event-Management-System'
).replace(/\/$/, '');

/** Optional: shown on the Contact page only when set. */
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || '';
