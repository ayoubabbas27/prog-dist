from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from conference_booking.repositories import participant_repository


def get_all_participants(search=None):
    return participant_repository.get_all_participants(search=search)


def get_participant_by_id(participant_id):
    participant = participant_repository.get_participant_by_id(participant_id)
    if participant is None:
        raise NotFound(f'Participant with ID {participant_id} not found.')
    return participant


def create_participant(requesting_user, first_name, last_name, email, phone='', organization=''):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can create participant profiles.')

    if participant_repository.participant_exists_by_email(email):
        raise ValidationError({'email': 'A participant with this email already exists.'})

    return participant_repository.create_participant(
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone=phone,
        organization=organization,
    )


def update_participant(participant_id, requesting_user, **fields):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can update participant profiles.')

    participant = get_participant_by_id(participant_id)

    if 'email' in fields:
        new_email = fields['email'].lower().strip()
        if new_email != participant.email:
            if participant_repository.participant_exists_by_email(new_email):
                raise ValidationError({'email': 'A participant with this email already exists.'})
        fields['email'] = new_email

    allowed_fields = {'first_name', 'last_name', 'email', 'phone', 'organization'}
    filtered = {k: v for k, v in fields.items() if k in allowed_fields}

    return participant_repository.update_participant(participant, **filtered)


def delete_participant(participant_id, requesting_user):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can delete participant profiles.')

    participant = get_participant_by_id(participant_id)
    participant_repository.delete_participant(participant)


def get_or_create_participant_for_user(user):
    participant = participant_repository.get_participant_by_user_id(user.pk)
    if participant:
        return participant

    full_name = user.get_full_name().strip().split()
    first_name = full_name[0] if full_name else (user.first_name or user.username or 'User')
    last_name = ' '.join(full_name[1:]) if len(full_name) > 1 else (user.last_name or '')

    existing = participant_repository.get_participant_by_email(user.email)
    if existing and existing.user_id is None:
        existing.user = user
        existing.first_name = existing.first_name or first_name
        existing.last_name = existing.last_name or last_name
        existing.save()
        return existing

    if existing and existing.user_id != user.pk:
        raise ValidationError({'email': 'This email is already linked to another participant profile.'})

    return participant_repository.create_participant(
        first_name=first_name,
        last_name=last_name,
        email=user.email,
        phone='',
        organization='',
        user=user,
    )
