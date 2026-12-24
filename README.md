# Campus Event Management System (CEMS)

A full-stack web platform for organizing, approving and joining campus events at Addis Ababa University. Students browse and register for events, organizers create and manage them, and administrators review what goes public.

> **My updates to this team project:** I (Anatoli Chala) rebuilt the user interface around the team's React design and made the application more secure. Details are in [What changed](#what-changed-since-the-original-team-project).

![Home page](docs/screenshots/home.png)

## Features

- **Three roles:** student, organizer and admin, with JWT authentication and passwords hashed with bcrypt
- **Role-based access control** enforced on the server for every protected route
- **Event workflow:** organizers submit events, admins approve or reject them, and only approved events are public
- **Browse and search** events by title, venue and type (Workshop, Seminar, Competition, Conference, Cultural, Sports)
- **Registration** for students, with capacity limits and duplicate protection
- **Feedback and ratings** from registered students once an event has passed
- **Image upload** for event banners (JPG, PNG or WebP, max 5 MB), or an https image link
- **Dashboards** for each role: your registrations and past events (student), event creation and feedback (organizer), approvals, analytics and user roles (admin)
- **Separate admin portal** at `/admin` with its own sign-in

## Screenshots

| Events | Student dashboard |
|---|---|
| ![Events](docs/screenshots/events.png) | ![Student dashboard](docs/screenshots/student-dashboard.png) |

| Organizer dashboard | Admin dashboard |
|---|---|
| ![Organizer dashboard](docs/screenshots/organizer-dashboard.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

<p align="center"><img src="docs/screenshots/mobile-events.png" alt="Events page on a phone" width="260"></p>

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (TSX components), Vite 6, Radix UI, Motion, Lucide icons, Sonner |
| Styling | Tailwind CSS 4, based on the team's Figma design |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Security | Helmet, express-rate-limit, CORS allow-list, input validation |
| Uploads | multer |
| Version control | Git and GitHub |

## Repository structure

```
backend/     Express API: routes, controllers, models, middleware, scripts
frontend/    React app (see frontend/README.md)
docs/        Project proposal, reports and screenshots
SECURITY.md  Security measures, test results and known limitations
```

## Getting started

**Requirements:** Node.js 20.19 or newer, and a MongoDB database (local or MongoDB Atlas).

### 1. Backend

```bash
git clone https://github.com/anatoliugr-4369-16-bot/Campus-Event-Management-System.git
cd Campus-Event-Management-System/backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
```

Fill in `.env` with your own values:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cems
JWT_SECRET=a_long_random_string_of_32_or_more_characters
CORS_ORIGIN=http://localhost:5173
```

Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Then start the API:

```bash
npm start
```

### 2. Create an admin account

Admins cannot register themselves. Create one with the seed script:

```powershell
$env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="choose-a-strong-password"; node scripts/seedAdmin.js
```

(On macOS or Linux: `ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/seedAdmin.js`.)

To fill a new database with six sample events:

```powershell
node scripts/seedEvents.js
```

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. The admin portal is at `http://localhost:5173/admin`. Students must register with an `@aau.edu.et` email address; organizers can use any email.

### Deploying

Set `CORS_ORIGIN` on the backend to your frontend's URL (and `TRUST_PROXY=1` if the backend sits behind a proxy), set `VITE_API_URL` for the frontend build, and run `npm run build` in `frontend`. The host must serve `index.html` for `/admin`.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a student or organizer account |
| POST | `/api/auth/login` | public | Log in, returns a token and the user |
| GET | `/api/events` | public | List approved events (with registered counts) |
| GET | `/api/events/:id` | public | One approved event with its organizer |
| GET | `/api/events/my` | organizer | Events created by the logged-in organizer |
| POST | `/api/events` | organizer | Create an event (multipart, optional image) |
| PUT / DELETE | `/api/events/:id` | organizer (owner) | Update or delete an event |
| GET | `/api/events/admin/pending` | admin | Events waiting for review |
| PATCH | `/api/events/admin/approve/:id` | admin | Approve an event |
| PATCH | `/api/events/admin/reject/:id` | admin | Reject an event |
| GET | `/api/events/admin/all` | admin | Every event, any status |
| POST | `/api/registrations/:eventId` | student | Register for an event |
| GET | `/api/registrations/me` | logged in | My registrations |
| POST | `/api/feedback/:eventId` | student | Rate an event after it has passed |
| GET | `/api/feedback/event/:eventId` | organizer (owner) | Feedback for an event |
| GET | `/api/admin/users` | admin | List users |
| PUT | `/api/admin/users/:userId/role` | admin | Change a user's role |
| GET | `/api/admin/stats` | admin | Totals for the dashboard |

Protected routes expect the header `Authorization: Bearer <token>`.

## Security

The API validates input, limits login attempts, restricts CORS, sets secure headers and re-checks the user's role in the database on every request. A script with 64 attack checks (forged tokens, privilege escalation, injection, mass assignment, bad uploads and more) passes in full. Details, how to run it and the known limitations are in [SECURITY.md](SECURITY.md).

## What changed since the original team project

Updates made by Anatoli Chala on top of the team's original repository:

- **Frontend:** replaced the plain HTML frontend with the team's React UI and connected it to the API: login and signup, real events, registration, ratings, and student, organizer and admin dashboards
- **Admin portal:** a separate sign-in at `/admin`, kept off the public site, with its own session, event details before approval and clickable summary cards
- **UI update:** redesigned About and Contact pages and footer, page animations, show/hide password buttons, and event covers by upload or image link
- **Security hardening:** input validation, rate limiting, Helmet, CORS allow-list, field whitelisting on events, ownership checks, a central error handler, startup checks for secrets, and a security check script (see [SECURITY.md](SECURITY.md))
- **Fix:** a case-sensitive model import that crashed the server on Linux and macOS
- **Security:** removed debug logging that printed environment variables and the database URI
- **Backend features:** event category and capacity, registered counts, a "full event" check, duplicate-registration protection, and the logged-in user returned on login
- **Setup:** `.env.example`, an admin seed script, an automatic uploads folder, a single lockfile and a stricter `.gitignore`
- **Content clean-up:** removed placeholder contact details, dead links and unsupported claims from the interface
- **Dependencies:** upgraded to Mongoose 9, which clears the critical advisory in the MongoDB driver
- **Documentation:** this README, `SECURITY.md` and a frontend README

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
