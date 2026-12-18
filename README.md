# Campus Event Management System (CEMS)

A full-stack web platform for organizing, approving and joining campus events at Addis Ababa University. Students browse and register for events, organizers create and manage them, and administrators review and approve what goes public.

## Features

- **Authentication** with three roles: student, organizer and admin (JWT, passwords hashed with bcrypt)
- **Role-based access control** enforced in middleware on the API
- **Event workflow:** organizers submit events, admins approve or reject them, and only approved events are public
- **Event listing and search** with categories (Workshop, Seminar, Competition, Conference, Cultural, Sports)
- **Event registration** for students, with capacity limits and duplicate protection
- **Feedback and ratings** from registered students after an event has passed
- **Image upload** for event banners (JPG, PNG or WebP, max 5 MB)
- **Admin tools:** pending-event queue, user list, role changes and statistics

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Uploads | multer |
| Version control | Git and GitHub |

## Repository structure

```
backend/     Express API: routes, controllers, models, middleware, scripts
frontend/    Pages, styles and scripts (student, organizer and admin views)
docs/        Project proposal and reports
```

## Getting started

**Requirements:** Node.js 18 or newer, and a MongoDB database (local or MongoDB Atlas).

1. Clone the repository and install the backend dependencies:
   ```bash
   git clone https://github.com/anatoliugr-4369-16-bot/Campus-Event-Management-System.git
   cd Campus-Event-Management-System/backend
   npm install
   ```
2. Create your environment file from the example and fill in your own values:
   ```bash
   cp .env.example .env        # on Windows PowerShell: Copy-Item .env.example .env
   ```
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/cems
   JWT_SECRET=use_a_long_random_string
   ```
3. Start the API:
   ```bash
   node app.js
   ```
   The server runs on `http://localhost:5000`.
4. Create an admin account (admins cannot self-register):
   ```bash
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=ChangeMe123 node scripts/seedAdmin.js
   ```
   In PowerShell:
   ```powershell
   $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="ChangeMe123"; node scripts/seedAdmin.js
   ```
5. Open `frontend/index.html` in a browser (or serve the `frontend` folder with any static server). The pages call the API at `http://localhost:5000/api`.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a student or organizer account |
| POST | `/api/auth/login` | public | Log in, returns a token and the user |
| GET | `/api/events` | public | List approved events (with registered counts) |
| GET | `/api/events/:id` | public | One event with its organizer |
| GET | `/api/events/my` | organizer | Events created by the logged-in organizer |
| POST | `/api/events` | organizer | Create an event (multipart, optional image) |
| PUT / DELETE | `/api/events/:id` | organizer | Update or delete an event |
| GET | `/api/events/admin/pending` | admin | Events waiting for review |
| PATCH | `/api/events/admin/approve/:id` | admin | Approve an event |
| PATCH | `/api/events/admin/reject/:id` | admin | Reject an event |
| GET | `/api/events/admin/all` | admin | Every event, any status |
| POST | `/api/registrations/:eventId` | student | Register for an event |
| GET | `/api/registrations/me` | logged in | My registrations |
| POST | `/api/feedback/:eventId` | student | Rate an event after it has passed |
| GET | `/api/feedback/event/:eventId` | organizer | Feedback for an event |
| GET | `/api/admin/users` | admin | List users |
| PUT | `/api/admin/users/:userId/role` | admin | Change a user's role |
| GET | `/api/admin/stats` | admin | Totals for the dashboard |

Protected routes expect the header `Authorization: Bearer <token>`.

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Tokens expire after one day, and every protected route checks the user's role on the server.
- Uploads are limited to image files up to 5 MB.
- Secrets live in `backend/.env`, which is git-ignored. Only `.env.example` with placeholder values is committed.

## What changed since the original team project

Updates made by Anatoli Chala on top of the team's original repository:

- **Fix:** a case-sensitive model import that crashed the server on Linux and macOS
- **Security:** removed debug logging that printed environment variables and the database URI
- **Backend features:** event category and capacity, registered counts, a "full event" check, duplicate-registration protection, and the logged-in user returned on login
- **Setup:** `.env.example`, an admin seed script, an automatic uploads folder, a single lockfile and a stricter `.gitignore`
- **Documentation:** this README with setup steps and an API overview

## Team

| Member | Role |
|---|---|
| Anatoli Chala | Backend and Database Coordinator |
| Christian Elias | System Analyst and Documentation Manager |
| Menal Abdulkadir | Quality Assurance and Testing Lead |
| Natnael Henok | Quality Assurance and Testing Lead |
| Ruth Tewodros | UI/UX Design and Frontend Coordinator |
| Selam Tewodros | Backend and Database Coordinator |
| Yordanos Bisrat | Project Planner and Workflow Manager |

This is a group project. The original repository was created and managed by Yordanos Bisrat, and the full commit history of the team is kept in this repository.

## License

Released under the MIT License. See [LICENSE](LICENSE).
