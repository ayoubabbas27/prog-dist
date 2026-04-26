from conference_booking.models import Event


def get_all_events(filters=None):
    qs = Event.objects.select_related('created_by').all()

    if filters:
        if filters.get('date'):
            qs = qs.filter(date=filters['date'])
        if filters.get('date_from'):
            qs = qs.filter(date__gte=filters['date_from'])
        if filters.get('date_to'):
            qs = qs.filter(date__lte=filters['date_to'])
        if filters.get('status'):
            qs = qs.filter(status=filters['status'])

    return qs


def get_event_by_id(event_id):
    try:
        return Event.objects.select_related('created_by').get(pk=event_id)
    except Event.DoesNotExist:
        return None


def create_event(title, date, created_by, description='', category=Event.CATEGORY_TECHNOLOGY,
                 location='', time=None, capacity=0, price=0, image='', status=Event.STATUS_UPCOMING):
    event = Event.objects.create(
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
        created_by=created_by,
    )
    return event


def update_event(event, **fields):
    for field, value in fields.items():
        setattr(event, field, value)
    event.save()
    return event


def delete_event(event):
    event.delete()


def event_exists_by_id(event_id):
    return Event.objects.filter(pk=event_id).exists()
