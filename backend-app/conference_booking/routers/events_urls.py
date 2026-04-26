"""URL configuration for the events service.

Exposes events, participants, registrations, dashboard, and public endpoints.
"""
from django.urls import path

from conference_booking.routers import (
    auth_router,
    event_router,
    participant_router,
    registration_router,
    dashboard_router,
)


urlpatterns = [
    # Health check for Kubernetes probes
    path('health/', auth_router.health, name='events-health'),

    # Public events
    path('public/events/', event_router.public_event_list, name='public-event-list'),
    path('public/events/<int:event_id>/', event_router.public_event_detail, name='public-event-detail'),

    # Private events
    path('events/', event_router.event_list, name='event-list'),
    path('events/<int:event_id>/', event_router.event_detail, name='event-detail'),
    path('events/<int:event_id>/registrations/', event_router.event_registrations, name='event-registrations'),

    # Participants
    path('participants/', participant_router.participant_list, name='participant-list'),
    path('participants/<int:participant_id>/', participant_router.participant_detail, name='participant-detail'),
    path('participants/<int:participant_id>/registrations/', participant_router.participant_registrations, name='participant-registrations'),

    # Registrations
    path('registrations/', registration_router.registration_list, name='registration-list'),
    path('registrations/<int:registration_id>/', registration_router.registration_detail, name='registration-detail'),
    path('registrations/<int:registration_id>/cancel/', registration_router.cancel_registration, name='registration-cancel'),

    # Dashboard
    path('dashboard/', dashboard_router.dashboard, name='dashboard'),
]
