from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Event, Participant, Registration


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'username', 'role', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_active')
    search_fields = ('email', 'username')
    ordering = ('email',)
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Role', {'fields': ('role',)}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Role', {'fields': ('role', 'email')}),
    )


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'date', 'status', 'capacity', 'registered_count', 'created_by')
    list_filter = ('status', 'date')
    search_fields = ('title', 'location', 'description')
    ordering = ('date',)
    readonly_fields = ('created_at', 'updated_at', 'registered_count')
    date_hierarchy = 'date'


@admin.register(Participant)
class ParticipantAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'email', 'organization', 'phone', 'created_at')
    search_fields = ('first_name', 'last_name', 'email', 'organization')
    ordering = ('last_name', 'first_name')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('participant', 'event', 'status', 'registered_at')
    list_filter = ('status', 'event')
    search_fields = ('participant__email', 'event__title')
    ordering = ('registered_at',)
    readonly_fields = ('registered_at', 'updated_at')
