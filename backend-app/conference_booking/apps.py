from django.apps import AppConfig


class ConferenceBookingConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'conference_booking'
    verbose_name = 'Conference Booking'

    def ready(self):
        pass
