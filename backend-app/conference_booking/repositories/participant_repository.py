from conference_booking.models import Participant


def get_all_participants(search=None):
    qs = Participant.objects.all()
    if search:
        qs = qs.filter(
            first_name__icontains=search
        ) | qs.filter(
            last_name__icontains=search
        ) | qs.filter(
            email__icontains=search
        ) | qs.filter(
            organization__icontains=search
        )
        qs = qs.distinct()
    return qs


def get_participant_by_id(participant_id):
    try:
        return Participant.objects.get(pk=participant_id)
    except Participant.DoesNotExist:
        return None


def get_participant_by_email(email):
    try:
        return Participant.objects.get(email=email.lower().strip())
    except Participant.DoesNotExist:
        return None


def get_participant_by_user_id(user_id):
    try:
        return Participant.objects.get(user_id=user_id)
    except Participant.DoesNotExist:
        return None


def create_participant(first_name, last_name, email, phone='', organization='', user=None):
    participant = Participant.objects.create(
        first_name=first_name,
        last_name=last_name,
        email=email.lower().strip(),
        user=user,
        phone=phone,
        organization=organization,
    )
    return participant


def update_participant(participant, **fields):
    for field, value in fields.items():
        setattr(participant, field, value)
    participant.save()
    return participant


def delete_participant(participant):
    participant.delete()


def participant_exists_by_email(email):
    return Participant.objects.filter(email=email.lower().strip()).exists()
