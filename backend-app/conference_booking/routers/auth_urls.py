"""URL configuration for the auth service.

Exposes authentication and user management endpoints only.
"""
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from conference_booking.routers import auth_router, user_router


urlpatterns = [
    # Health check for Kubernetes probes
    path('health/', auth_router.health, name='auth-health'),

    # Authentication
    path('auth/register/', auth_router.register, name='auth-register'),
    path('auth/login/', auth_router.login, name='auth-login'),
    path('auth/logout/', auth_router.logout, name='auth-logout'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/me/', auth_router.me, name='auth-me'),

    # Users
    path('users/', user_router.list_users, name='user-list'),
    path('users/<int:user_id>/', user_router.user_detail, name='user-detail'),
]
