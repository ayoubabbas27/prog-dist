from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from conference_booking.models import Registration
from conference_booking.repositories import registration_repository
from conference_booking.services import event_service, participant_service


def get_all_registrations():
    return registration_repository.get_all_registrations()


def get_visible_registrations(requesting_user):
    if requesting_user.is_admin:
        return registration_repository.get_all_registrations()
    return registration_repository.get_registrations_for_user(requesting_user.pk)


def get_registrations_for_event(event_id):
    event_service.get_event_by_id(event_id)
    return registration_repository.get_registrations_for_event(event_id)


def get_registrations_for_participant(participant_id):
    participant_service.get_participant_by_id(participant_id)
    return registration_repository.get_registrations_for_participant(participant_id)


def get_registration_by_id(registration_id):
    registration = registration_repository.get_registration_by_id(registration_id)
    if registration is None:
        raise NotFound(f'Registration with ID {registration_id} not found.')
    return registration


def get_registration_by_id_for_user(registration_id, requesting_user):
    registration = get_registration_by_id(registration_id)
    if requesting_user.is_admin:
        return registration
    if not registration.participant or registration.participant.user_id != requesting_user.pk:
        raise PermissionDenied('You can only access your own registrations.')
    return registration


def register_participant_to_event(requesting_user, participant_id, event_id, ticket_type=Registration.TICKET_STANDARD, notes=''):
    if not requesting_user.is_admin:
        if participant_id is not None:
            participant = participant_service.get_participant_by_id(participant_id)
            if participant.user_id != requesting_user.pk:
                raise PermissionDenied('You can only create registrations for your own account.')
        else:
            participant = participant_service.get_or_create_participant_for_user(requesting_user)
    else:
        if participant_id is None:
            raise ValidationError({'participant': 'participant is required for admin registration creation.'})
        participant = participant_service.get_participant_by_id(participant_id)

    event = event_service.get_event_by_id(event_id)

    if event.status == 'cancelled':
        raise ValidationError({'event': 'Cannot register for a cancelled event.'})

    valid_ticket_types = [c[0] for c in Registration.TICKET_CHOICES]
    if ticket_type not in valid_ticket_types:
        raise ValidationError({'ticket_type': f'Ticket type must be one of: {valid_ticket_types}'})

    if registration_repository.registration_exists(participant.pk, event.pk):
        raise ValidationError({'non_field_errors': 'This participant is already registered for this event.'})

    confirmed_count = registration_repository.count_confirmed_registrations_for_event(event.pk)
    if event.capacity > 0 and confirmed_count >= event.capacity:
        status = Registration.STATUS_WAITLISTED
    else:
        status = Registration.STATUS_CONFIRMED

    return registration_repository.create_registration(
        participant=participant,
        event=event,
        ticket_type=ticket_type,
        status=status,
        notes=notes,
    )


def update_registration_status(registration_id, requesting_user, status, notes=None, ticket_type=None):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can update registration statuses.')

    valid_statuses = [c[0] for c in Registration.STATUS_CHOICES]
    if status not in valid_statuses:
        raise ValidationError({'status': f'Status must be one of: {valid_statuses}'})

    fields = {'status': status}
    if notes is not None:
        fields['notes'] = notes

    if ticket_type is not None:
        valid_ticket_types = [c[0] for c in Registration.TICKET_CHOICES]
        if ticket_type not in valid_ticket_types:
            raise ValidationError({'ticket_type': f'Ticket type must be one of: {valid_ticket_types}'})
        fields['ticket_type'] = ticket_type

    registration = get_registration_by_id_for_user(registration_id, requesting_user)

    return registration_repository.update_registration(registration, **fields)


def cancel_registration(registration_id, requesting_user):
    return update_registration_status(registration_id, requesting_user, Registration.STATUS_CANCELLED)


def delete_registration(registration_id, requesting_user):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can delete registrations.')

    registration = get_registration_by_id_for_user(registration_id, requesting_user)
    registration_repository.delete_registration(registration)


def get_dashboard_stats():
    from conference_booking.models import Event, Participant
    from django.utils import timezone

    today = timezone.now().date()

    total_events = Event.objects.count()
    upcoming_events = Event.objects.filter(date__gte=today, status='upcoming').count()
    total_participants = Participant.objects.count()
    total_registrations = registration_repository.get_all_registrations().count()
    recent_events = event_service.get_all_events().order_by('-created_at')[:5]

    return {
        'total_events': total_events,
        'upcoming_events': upcoming_events,
        'total_participants': total_participants,
        'total_registrations': total_registrations,
        'recent_events': recent_events,
    }
