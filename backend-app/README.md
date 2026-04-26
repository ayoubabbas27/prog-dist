# Conference Booking Backend

This is the Django REST backend for the conference booking application. It provides JWT authentication, CRUD APIs for events, participants, registrations, users, and a dashboard summary endpoint.

## What This Backend Does

The API is responsible for:

- authenticating users with JWT
- exposing public event pages for the marketing site
- letting admin users manage events, participants, and registrations
- serving dashboard metrics to the authenticated frontend
- enforcing role-based permissions and business rules

## Tech Stack

- Django
- Django REST Framework
- Simple JWT
- django-cors-headers
- SQLite

## Project Structure

The app is organized in three layers plus the Django project config:

```text
backend/
├── manage.py
├── setup.py
├── db.sqlite3
├── requirements.txt
├── config/
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
└── conference_booking/
    ├── models.py
    ├── serializers.py
    ├── admin.py
    ├── migrations/
    ├── repositories/
    ├── services/
    └── routers/
```

### Model Layer

[models.py](conference_booking/models.py) defines the database entities:

- `User` with `role` set to `admin` or `viewer`
- `Event` with `category`, `price`, `image`, `status`, and capacity tracking
- `Participant` with personal and organization fields
- `Registration` linking participants to events with `ticket_type`, `status`, and `notes`

### Serializer Layer

[serializers.py](conference_booking/serializers.py) handles request validation and response formatting.

Key points:

- event serializers expose `registered_count`, `is_full`, and `organizer`
- registration serializers include `ticket_type` and nested participant data
- user serializers keep authentication and public profile fields separate

### Repository Layer

The repository modules are thin database access helpers:

- [repositories/user_repository.py](conference_booking/repositories/user_repository.py)
- [repositories/event_repository.py](conference_booking/repositories/event_repository.py)
- [repositories/participant_repository.py](conference_booking/repositories/participant_repository.py)
- [repositories/registration_repository.py](conference_booking/repositories/registration_repository.py)

They are responsible for reading and writing ORM objects, not business rules.

### Service Layer

The service modules enforce business rules:

- [services/user_service.py](conference_booking/services/user_service.py)
- [services/event_service.py](conference_booking/services/event_service.py)
- [services/participant_service.py](conference_booking/services/participant_service.py)
- [services/registration_service.py](conference_booking/services/registration_service.py)

This is where permission checks and cross-resource rules live, such as:

- only admins can create or mutate data
- duplicate registrations are rejected
- full events push new registrations to `waitlisted`
- cancelled events cannot be registered for

### Router Layer

The HTTP endpoints live in [routers](conference_booking/routers):

- [auth_router.py](conference_booking/routers/auth_router.py)
- [user_router.py](conference_booking/routers/user_router.py)
- [event_router.py](conference_booking/routers/event_router.py)
- [participant_router.py](conference_booking/routers/participant_router.py)
- [registration_router.py](conference_booking/routers/registration_router.py)
- [dashboard_router.py](conference_booking/routers/dashboard_router.py)
- [permissions.py](conference_booking/routers/permissions.py)
- [exception_handler.py](conference_booking/routers/exception_handler.py)

Routers only validate HTTP input and delegate to services.

## API Overview

All routes are mounted under `/api/`.

### Authentication

- `POST /api/auth/register/` create a new account
- `POST /api/auth/login/` get access and refresh tokens
- `POST /api/auth/logout/` blacklist a refresh token
- `POST /api/auth/refresh/` refresh an access token
- `GET /api/auth/me/` get the authenticated user profile

### Public Events

- `GET /api/public/events/` public event listing for the marketing site
- `GET /api/public/events/<id>/` public event detail

### Private Events

- `GET /api/events/` list events, supports `date`, `date_from`, `date_to`, `status`
- `POST /api/events/` create an event
- `GET /api/events/<id>/` get event detail
- `PATCH /api/events/<id>/` update an event
- `DELETE /api/events/<id>/` delete an event
- `GET /api/events/<id>/registrations/` list registrations for an event

### Participants

- `GET /api/participants/` list participants, supports `search`
- `POST /api/participants/` create a participant
- `GET /api/participants/<id>/` get participant detail
- `PATCH /api/participants/<id>/` update a participant
- `DELETE /api/participants/<id>/` delete a participant
- `GET /api/participants/<id>/registrations/` list registrations for a participant

### Registrations

- `GET /api/registrations/` list registrations
- `POST /api/registrations/` create a registration
- `GET /api/registrations/<id>/` get registration detail
- `PATCH /api/registrations/<id>/` update status, notes, or ticket type
- `DELETE /api/registrations/<id>/` delete a registration
- `POST /api/registrations/<id>/cancel/` cancel a registration

### Users

- `GET /api/users/` list users
- `GET /api/users/<id>/` get a user profile
- `PATCH /api/users/<id>/` update a user profile
- `DELETE /api/users/<id>/` delete a user

### Dashboard

- `GET /api/dashboard/` return summary stats and recent events

## Auth And Permissions

The backend uses JWT access and refresh tokens. The frontend should send the access token as:

`Authorization: Bearer <token>`

Role behavior:

- `viewer` users can read authenticated resources
- `admin` users can create, update, and delete data

## Data Contract Notes

Important fields exposed by the API:

- `Event`: `category`, `price`, `image`, `status`, `registered_count`, `is_full`, `organizer`
- `Participant`: `first_name`, `last_name`, `full_name`, `organization`
- `Registration`: `ticket_type`, `status`, `notes`, `event_title`, `event_date`

## Setup

From the backend directory:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python setup.py
python manage.py runserver
```

The setup script:

- applies migrations
- creates the default admin and viewer users if they do not exist
- loads sample data for events, participants, and registrations

## Default Users

| Email | Password | Role |
| --- | --- | --- |
| admin@example.com | admin123 | admin |
| viewer@example.com | viewer123 | viewer |

## Environment Variables

- `SECRET_KEY` for Django security
- `DEBUG` to toggle debug mode
- `ALLOWED_HOSTS` for host configuration
- `CORS_ALLOWED_ORIGINS` for frontend access
- `VITE_API_BASE_URL` is used by the frontend, not the backend

## Admin

The Django admin is configured in [admin.py](conference_booking/admin.py) for all core models.
