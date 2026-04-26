from conference_booking.models import Registration


def get_all_registrations():
    return Registration.objects.select_related('participant', 'event').all()


def get_registrations_for_event(event_id):
    return Registration.objects.select_related('participant', 'event').filter(event_id=event_id)


def get_registrations_for_participant(participant_id):
    return Registration.objects.select_related('participant', 'event').filter(participant_id=participant_id)


def get_registrations_for_user(user_id):
    return Registration.objects.select_related('participant', 'event').filter(participant__user_id=user_id)


def get_registration_by_id(registration_id):
    try:
        return Registration.objects.select_related('participant', 'event').get(pk=registration_id)
    except Registration.DoesNotExist:
        return None


def get_registration_by_participant_and_event(participant_id, event_id):
    try:
        return Registration.objects.get(participant_id=participant_id, event_id=event_id)
    except Registration.DoesNotExist:
        return None


def create_registration(participant, event, ticket_type=Registration.TICKET_STANDARD, status=Registration.STATUS_CONFIRMED, notes=''):
    registration = Registration.objects.create(
        participant=participant,
        event=event,
        ticket_type=ticket_type,
        status=status,
        notes=notes,
    )
    return registration


def update_registration(registration, **fields):
    for field, value in fields.items():
        setattr(registration, field, value)
    registration.save()
    return registration


def delete_registration(registration):
    registration.delete()


def registration_exists(participant_id, event_id):
    return Registration.objects.filter(
        participant_id=participant_id,
        event_id=event_id
    ).exists()


def count_confirmed_registrations_for_event(event_id):
    return Registration.objects.filter(event_id=event_id, status=Registration.STATUS_CONFIRMED).count()
