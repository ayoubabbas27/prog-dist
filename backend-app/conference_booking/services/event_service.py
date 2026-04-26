"""
Event Service — Business logic for event management.
Uses the event_repository for database operations.
For operations involving other resources, delegates to their respective services.
"""
from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from conference_booking.models import Event
from conference_booking.repositories import event_repository


def get_all_events(filters=None):
    return event_repository.get_all_events(filters=filters)


def get_event_by_id(event_id):
    event = event_repository.get_event_by_id(event_id)
    if event is None:
        raise NotFound(f'Event with ID {event_id} not found.')
    return event


def create_event(requesting_user, title, date, description='', category=Event.CATEGORY_TECHNOLOGY,
                 location='', time=None, capacity=0, price=0, image='', status=Event.STATUS_UPCOMING):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can create events.')

    if capacity < 0:
        raise ValidationError({'capacity': 'Capacity cannot be negative.'})

    if price < 0:
        raise ValidationError({'price': 'Price cannot be negative.'})

    valid_statuses = [c[0] for c in Event.STATUS_CHOICES]
    if status not in valid_statuses:
        raise ValidationError({'status': f'Status must be one of: {valid_statuses}'})

    return event_repository.create_event(
        title=title,
        description=description,
        category=category,
        location=location,
        date=date,
        time=time,
        capacity=capacity,
        price=price,
        image=image,
        status=status,
        created_by=requesting_user,
    )


def update_event(event_id, requesting_user, **fields):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can update events.')

    event = get_event_by_id(event_id)

    if 'capacity' in fields and fields['capacity'] < 0:
        raise ValidationError({'capacity': 'Capacity cannot be negative.'})

    if 'status' in fields:
        valid_statuses = [c[0] for c in Event.STATUS_CHOICES]
        if fields['status'] not in valid_statuses:
            raise ValidationError({'status': f'Status must be one of: {valid_statuses}'})

    if 'price' in fields and fields['price'] < 0:
        raise ValidationError({'price': 'Price cannot be negative.'})

    allowed_fields = {'title', 'description', 'category', 'location', 'date', 'time', 'capacity', 'price', 'image', 'status'}
    filtered = {k: v for k, v in fields.items() if k in allowed_fields}

    return event_repository.update_event(event, **filtered)


def delete_event(event_id, requesting_user):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admin users can delete events.')

    event = get_event_by_id(event_id)
    event_repository.delete_event(event)
