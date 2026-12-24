# Security

This document describes how the CEMS API protects its data, how it was tested, and what is still open.

## What is protected

| Area | Measure |
|---|---|
| Passwords | Hashed with bcrypt, never returned by any endpoint. Minimum 8 characters. |
| Sessions | JWT tokens that expire after one day. On every request the server re-reads the user from the database, so deleted users and role changes take effect immediately. |
| Access control | Role checks (student, organizer, admin) on the server for every protected route. Admin accounts cannot be self-registered, they are created with `backend/scripts/seedAdmin.js`. |
| Ownership | Organizers can only edit, delete or read feedback for their own events. Admins cannot change their own role. |
| Input | Login and register accept plain strings only (blocks NoSQL operator injection). Feedback ratings must be whole numbers from 1 to 5. Malformed ids return 400. JSON bodies are limited to 100 KB. |
| Mass assignment | Organizers can only set title, description, date, location, category and capacity. Status, owner and rating are controlled by the server. The cover image can only be an uploaded file or an https link. |
| Visibility | Pending and rejected events are never returned by the public endpoints. |
| Uploads | Images only (JPG, PNG, WebP), 5 MB maximum, random file names. Image links must use https and are never downloaded by the server. |
| Brute force | Login and register are limited to 20 attempts per 15 minutes per IP, the whole API to 600 requests per 15 minutes. |
| Browser protections | Helmet security headers, CORS restricted to the configured frontend origin (`CORS_ORIGIN`). |
| Errors | Central error handler returns short JSON messages and never a stack trace. |
| Configuration | The server refuses to start without `MONGO_URI` and `JWT_SECRET`, and requires a 32+ character secret in production. Secrets live in `backend/.env`, which is git-ignored. |
| Admin area | Separate sign-in at `/admin`. The public login refuses admin accounts and the admin login refuses everyone else. The page is not linked from the public site, and the API enforces the role regardless. |

## How it was tested

`backend/scripts/securityCheck.js` attacks a running API with 64 checks and prints PASS or FAIL for each:

- no token, forged token, `alg: none` token and garbage token on all 17 protected routes
- every role against routes it should not reach (student, organizer and admin)
- privilege escalation: registering as admin, editing another organizer's event, reading another organizer's feedback
- NoSQL injection in login and register
- mass assignment on event create and update
- invalid ids, oversized bodies, malformed JSON, fake and oversized image uploads
- CORS from an unknown origin, security headers, path traversal on `/uploads`
- a token for a deleted user, and a token for a demoted user

Result: **64 of 64 pass**. The same checks run against the original backend failed 24 of 64, for example a student could register for an unapproved event and a request could set an event's rating directly.

Separately verified: after 20 login attempts the API answers 429, and the server exits when `JWT_SECRET` is missing.

To run the checks yourself, use a local or test database, start the API with a high limit so rate limiting does not interfere, then run the script:

```powershell
cd backend
$env:AUTH_RATE_LIMIT=1000; npm start
# in a second terminal:
$env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="your-admin-password"; node scripts/securityCheck.js
```

The script creates a few test accounts and events and deletes them when it finishes.

## Known limitations

- The login token is stored in the browser's `localStorage`. This is simple, but a cross-site scripting bug would expose it. The frontend renders all user text through React, which escapes it by default.
- Uploaded files are checked by extension and declared type, not by their contents.
- Linked images load from another website, which can see visitors' IP addresses and can change the picture after approval.
- There is no email verification or password reset yet.
- There is no account lockout beyond IP-based rate limiting.
- `npm audit` still reports advisories in the MongoDB driver used by Mongoose 8. They affect SRV connection strings and OIDC authentication. Upgrading to a newer Mongoose major version is planned.
- The checks cover the API. The frontend has not had a separate security review.

## Reporting a problem

Open an issue on the repository, or contact the maintainer directly for anything sensitive.
