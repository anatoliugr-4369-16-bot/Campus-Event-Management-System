# CEMS frontend

React single-page app for the Campus Event Management System. It talks to the Express API in `../backend`.

## Stack

- React 18 (components written in TSX, built with Vite 6)
- Radix UI primitives (shadcn-style components in `src/components/ui`)
- Motion for animation, Lucide icons, Sonner toasts
- Hash-based routing for the public site (`#events`, `#event/<id>`, `#dashboard`), plus a separate entry point at `/admin`

The interface comes from the team's original Figma design. The code that connects it to the API (login, events, registration, dashboards, admin portal) was added on top.

## Run it

```bash
cd frontend
npm install
cp .env.example .env     # PowerShell: Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. The backend must be running, see the root README. The admin portal is at `http://localhost:5173/admin`.

## Settings (`.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the API, for example `http://localhost:5000` |
| `VITE_REPO_URL` | Optional, adds an "open an issue" link to the Contact page |
| `VITE_CONTACT_EMAIL` | Optional, adds an email address to the Contact page |

## Build

```bash
npm run build
```

The production files are written to `build/`. The admin portal needs your host to serve `index.html` for the `/admin` path (a single-page-app fallback; Netlify, Vercel and most static hosts offer it).

## Structure

```
src/
  pages/        Landing, Events, EventDetail, Login, Signup, About, Contact, Dashboard, AdminPortal
    dashboard/  Student, Organizer and Admin dashboards
  components/   Navbar, Footer, EventCard, dialogs and the ui/ primitives
  context/      AuthContext (login state and token)
  hooks/        useEvents
  lib/          api client and event helpers
```
