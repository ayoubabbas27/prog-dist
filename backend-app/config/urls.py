import os

from django.contrib import admin
from django.urls import path, include


SERVICE_NAME = os.environ.get('SERVICE_NAME', 'auth').lower()

if SERVICE_NAME == 'events':
    api_module = 'conference_booking.routers.events_urls'
else:
    api_module = 'conference_booking.routers.auth_urls'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(api_module)),
]
