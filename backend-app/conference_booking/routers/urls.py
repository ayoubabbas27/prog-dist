from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from conference_booking.routers import (
    auth_router,
    user_router,
    event_router,
    participant_router,
    registration_router,
    dashboard_router,
)

urlpatterns = [
    path('auth/register/', auth_router.register, name='auth-register'),
    path('auth/login/', auth_router.login, name='auth-login'),
    path('auth/logout/', auth_router.logout, name='auth-logout'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/me/', auth_router.me, name='auth-me'),

    path('users/', user_router.list_users, name='user-list'),
    path('users/<int:user_id>/', user_router.user_detail, name='user-detail'),

    path('public/events/', event_router.public_event_list, name='public-event-list'),
    path('public/events/<int:event_id>/', event_router.public_event_detail, name='public-event-detail'),
    path('events/', event_router.event_list, name='event-list'),
    path('events/<int:event_id>/', event_router.event_detail, name='event-detail'),
    path('events/<int:event_id>/registrations/', event_router.event_registrations, name='event-registrations'),

    path('participants/', participant_router.participant_list, name='participant-list'),
    path('participants/<int:participant_id>/', participant_router.participant_detail, name='participant-detail'),
    path('participants/<int:participant_id>/registrations/', participant_router.participant_registrations, name='participant-registrations'),

    path('registrations/', registration_router.registration_list, name='registration-list'),
    path('registrations/<int:registration_id>/', registration_router.registration_detail, name='registration-detail'),
    path('registrations/<int:registration_id>/cancel/', registration_router.cancel_registration, name='registration-cancel'),

    path('dashboard/', dashboard_router.dashboard, name='dashboard'),
]
