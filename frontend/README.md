# Conference Booking Frontend

This is the React + TypeScript frontend for the conference booking system. It contains the marketing site, event pages, login flow, and an authenticated admin dashboard.

## What This Frontend Does

- renders the public website pages
- fetches live event data from the Django backend
- authenticates users with JWT
- exposes dashboard pages for events, participants, registrations, and overview stats
- keeps marketing content and backend-powered resources separate

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Fetch API for backend communication

## Project Structure

```text
frontend/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── styles/
│   ├── data/
│   ├── App.tsx
│   └── main.tsx
├── public/
├── index.html
├── vite.config.ts
├── package.json
└── tsconfig*.json
```

### Components

Reusable UI pieces live in [src/components](src/components):

- `Header` and `Footer` for the marketing site shell
- `Breadcrumb` for page navigation context
- `Countdown` for the homepage hero area
- `ProtectedRoute` for auth-gated routes
- `DashboardLayout` for the admin shell

### Context

The app uses two contexts:

- [AuthContext.tsx](src/context/AuthContext.tsx) for login, logout, and current user state
- The legacy mock store context has been removed; domain data now comes from the API hooks in `src/hooks`

### Hooks

All API communication now lives in [src/hooks](src/hooks). Each file maps to one resource:

- [api.ts](src/hooks/api.ts) shared request helper, token storage, and refresh handling
- [auth.ts](src/hooks/auth.ts) login, logout, register, and current-user fetch
- [events.ts](src/hooks/events.ts) event CRUD and public event reads
- [participants.ts](src/hooks/participants.ts) participant CRUD
- [registrations.ts](src/hooks/registrations.ts) registration CRUD and cancel action
- [dashboard.ts](src/hooks/dashboard.ts) dashboard summary stats

This is the main integration layer between frontend and backend.

### Pages

Public pages live in [src/pages](src/pages):

- `Home` marketing landing page
- `About` company/about page
- `Events` public event list
- `EventDetail` public event detail view
- `Contact` contact form page
- `Login` JWT login form

Dashboard pages live in [src/pages/dashboard](src/pages/dashboard):

- `DashboardHome` KPI overview
- `DashboardEvents` event list and delete flow
- `EventForm` create/edit event form
- `DashboardParticipants` participant CRUD
- `DashboardRegistrations` registration CRUD

### Static Data

[src/data/data.ts](src/data/data.ts) is still used for non-API marketing content such as speaker cards and brand logos. Event, participant, registration, and auth data now come from the backend.

## Data Flow

1. Public pages fetch event data from the backend using the public event endpoints.
2. Login stores JWT tokens in local storage.
3. Authenticated requests use the shared helper in [src/hooks/api.ts](src/hooks/api.ts).
4. Dashboard pages fetch live API data and render from normalized frontend models.
5. If a request returns 401, the helper tries to refresh the access token once.

## API Environment

In the distributed setup the frontend talks to the API gateway, not directly
to a Django service:

- with `docker compose`: gateway is at `http://localhost:8080`, and the
  frontend is built with `VITE_API_BASE_URL=/api` so the same hostname is
  used for the SPA and the API.
- on Kubernetes: the Ingress hostname is `conference.local` (or whatever
  you configured), and the frontend uses `VITE_API_BASE_URL=/api`.

For a fully local dev session without Docker, you can still run the
backend with `python manage.py runserver` and set:

```bash
VITE_API_BASE_URL=http://localhost:8000/api
```

## Setup

From the frontend directory:

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Routes

- `/` home
- `/about` about page
- `/events` public event list
- `/events/:id` public event detail
- `/contact` contact page
- `/login` login page
- `/dashboard` dashboard overview
- `/dashboard/events` event management
- `/dashboard/events/new` create event
- `/dashboard/events/:id/edit` edit event
- `/dashboard/participants` participant management
- `/dashboard/registrations` registration management

## Authentication Behavior

- The login form uses backend credentials.
- Session state is derived from JWT tokens in local storage.
- `ProtectedRoute` blocks unauthenticated users.
- `adminOnly` routes redirect non-admins back to the dashboard.

## Backend Contract Notes

The frontend expects these backend fields:

- `Event`: `category`, `price`, `image`, `registered_count`, `is_full`, `organizer`
- `Participant`: `first_name`, `last_name`, `organization`
- `Registration`: `ticket_type`, `event_title`, `event_date`, `notes`

## Build Note

The Vite build is configured to disable minification in [vite.config.ts](vite.config.ts) because the default minifier path was crashing in this environment. The code still compiles and bundles successfully.
