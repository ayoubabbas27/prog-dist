from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    ROLE_ADMIN = 'admin'
    ROLE_USER = 'user'
    ROLE_CHOICES = [
        (ROLE_ADMIN, 'Admin / Editor'),
        (ROLE_USER, 'User'),
    ]

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default=ROLE_USER)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return self.email

    @property
    def is_admin(self):
        return self.role == self.ROLE_ADMIN


class Event(models.Model):
    CATEGORY_TECHNOLOGY = 'Technology'
    CATEGORY_DESIGN = 'Design'
    CATEGORY_DEVELOPMENT = 'Development'
    CATEGORY_BUSINESS = 'Business'
    CATEGORY_MARKETING = 'Marketing'
    CATEGORY_CHOICES = [
        (CATEGORY_TECHNOLOGY, 'Technology'),
        (CATEGORY_DESIGN, 'Design'),
        (CATEGORY_DEVELOPMENT, 'Development'),
        (CATEGORY_BUSINESS, 'Business'),
        (CATEGORY_MARKETING, 'Marketing'),
    ]

    STATUS_UPCOMING = 'upcoming'
    STATUS_ONGOING = 'ongoing'
    STATUS_PAST = 'past'
    STATUS_CANCELLED = 'cancelled'
    STATUS_CHOICES = [
        (STATUS_UPCOMING, 'Upcoming'),
        (STATUS_ONGOING, 'Ongoing'),
        (STATUS_PAST, 'Past'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default=CATEGORY_TECHNOLOGY)
    location = models.CharField(max_length=255, blank=True, default='')
    date = models.DateField()
    time = models.TimeField(null=True, blank=True)
    capacity = models.PositiveIntegerField(default=0)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    image = models.URLField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_UPCOMING)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_events'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'events'
        ordering = ['date']
        verbose_name = 'Event'
        verbose_name_plural = 'Events'

    def __str__(self):
        return self.title

    @property
    def registered_count(self):
        return self.registrations.filter(status='confirmed').count()

    @property
    def is_full(self):
        if self.capacity == 0:
            return False
        return self.registered_count >= self.capacity


class Participant(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    user = models.OneToOneField(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='participant_profile'
    )
    phone = models.CharField(max_length=20, blank=True, default='')
    organization = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'participants'
        ordering = ['last_name', 'first_name']
        verbose_name = 'Participant'
        verbose_name_plural = 'Participants'

    def __str__(self):
        return f"{self.first_name} {self.last_name} <{self.email}>"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Registration(models.Model):
    TICKET_STANDARD = 'standard'
    TICKET_VIP = 'vip'
    TICKET_ONLINE = 'online'
    TICKET_CHOICES = [
        (TICKET_STANDARD, 'Standard'),
        (TICKET_VIP, 'VIP'),
        (TICKET_ONLINE, 'Online'),
    ]

    STATUS_CONFIRMED = 'confirmed'
    STATUS_CANCELLED = 'cancelled'
    STATUS_WAITLISTED = 'waitlisted'
    STATUS_CHOICES = [
        (STATUS_CONFIRMED, 'Confirmed'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_WAITLISTED, 'Waitlisted'),
    ]

    participant = models.ForeignKey(
        Participant,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    ticket_type = models.CharField(max_length=20, choices=TICKET_CHOICES, default=TICKET_STANDARD)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_CONFIRMED)
    notes = models.TextField(blank=True, default='')
    registered_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'registrations'
        unique_together = ('participant', 'event')
        ordering = ['registered_at']
        verbose_name = 'Registration'
        verbose_name_plural = 'Registrations'

    def __str__(self):
        return f"{self.participant} @ {self.event}"
