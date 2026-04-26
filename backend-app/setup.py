import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.core.management import call_command
from conference_booking.models import User, Event, Participant, Registration
import datetime


def run_migrations():
    print('\n[1/4] Running database migrations...')
    call_command('migrate', '--run-syncdb', verbosity=1)
    print('      Migrations complete.')


def create_superuser():
    print('\n[2/4] Creating admin superuser...')
    if User.objects.filter(email='admin@example.com').exists():
        print('      Admin user already exists — skipping.')
        return
    admin = User.objects.create_superuser(
        username='admin',
        email='admin@example.com',
        password='admin123',
        first_name='Admin',
        last_name='User',
    )
    admin.role = User.ROLE_ADMIN
    admin.save()
    print('      Created admin user: admin@example.com / admin123')


def create_demo_users():
    print('\n[3/4] Creating normal user accounts...')
    user_specs = [
        {
            'username': 'alice',
            'email': 'alice@example.com',
            'first_name': 'Alice',
            'last_name': 'Martin',
            'password': 'alice123',
        },
        {
            'username': 'bob',
            'email': 'bob@example.com',
            'first_name': 'Bob',
            'last_name': 'Dupont',
            'password': 'bob123',
        },
        {
            'username': 'carol',
            'email': 'carol@example.com',
            'first_name': 'Carol',
            'last_name': 'Leroy',
            'password': 'carol123',
        },
        {
            'username': 'david',
            'email': 'david@example.com',
            'first_name': 'David',
            'last_name': 'Morel',
            'password': 'david123',
        },
        {
            'username': 'emma',
            'email': 'emma@example.com',
            'first_name': 'Emma',
            'last_name': 'Petit',
            'password': 'emma123',
        },
    ]

    created = 0
    for spec in user_specs:
        user, was_created = User.objects.get_or_create(
            email=spec['email'],
            defaults={
                'username': spec['username'],
                'first_name': spec['first_name'],
                'last_name': spec['last_name'],
                'role': User.ROLE_USER,
            },
        )
        user.username = spec['username']
        user.first_name = spec['first_name']
        user.last_name = spec['last_name']
        user.role = User.ROLE_USER
        user.set_password(spec['password'])
        user.save()
        if was_created:
            created += 1

    print(f'      Ready {len(user_specs)} user accounts ({created} newly created).')


def load_sample_data():
    print('\n[4/4] Loading sample data...')
    admin = User.objects.get(email='admin@example.com')

    event_specs = [
        {
            'title': 'PyCon 2026',
            'description': 'The annual Python conference. Talks, workshops, and sprints.',
            'category': 'Technology',
            'location': 'Paris, France',
            'date': datetime.date(2026, 6, 15),
            'time': datetime.time(9, 0),
            'capacity': 300,
            'price': 299,
            'image': 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900&auto=format&fit=crop',
            'status': 'upcoming',
        },
        {
            'title': 'Django REST Workshop',
            'description': 'A hands-on workshop covering Django REST Framework best practices.',
            'category': 'Development',
            'location': 'Lyon, France',
            'date': datetime.date(2026, 7, 10),
            'time': datetime.time(14, 0),
            'capacity': 50,
            'price': 149,
            'image': 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900&auto=format&fit=crop',
            'status': 'upcoming',
        },
        {
            'title': 'React & Django Integration Day',
            'description': 'Learn how to connect a React SPA with a Django backend.',
            'category': 'Development',
            'location': 'Online',
            'date': datetime.date(2026, 5, 20),
            'time': datetime.time(10, 0),
            'capacity': 100,
            'price': 99,
            'image': 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=900&auto=format&fit=crop',
            'status': 'upcoming',
        },
        {
            'title': 'AI Product Strategy Forum',
            'description': 'Strategy sessions for teams shipping AI-powered products at scale.',
            'category': 'Business',
            'location': 'Berlin, Germany',
            'date': datetime.date(2026, 8, 6),
            'time': datetime.time(9, 30),
            'capacity': 180,
            'price': 249,
            'image': 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&auto=format&fit=crop',
            'status': 'upcoming',
        },
        {
            'title': 'Creative Design Sprint',
            'description': 'A collaborative design sprint focused on prototyping and validation.',
            'category': 'Design',
            'location': 'Amsterdam, Netherlands',
            'date': datetime.date(2026, 4, 22),
            'time': datetime.time(11, 0),
            'capacity': 75,
            'price': 129,
            'image': 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900&auto=format&fit=crop',
            'status': 'ongoing',
        },
        {
            'title': 'Digital Marketing Masterclass',
            'description': 'A practical masterclass on SEO, paid media, and conversion tracking.',
            'category': 'Marketing',
            'location': 'Online',
            'date': datetime.date(2026, 3, 14),
            'time': datetime.time(15, 0),
            'capacity': 120,
            'price': 89,
            'image': 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=900&auto=format&fit=crop',
            'status': 'past',
        },
        {
            'title': 'Startup Leadership Roundtable',
            'description': 'Founders and operators discussing fundraising, hiring, and execution.',
            'category': 'Business',
            'location': 'London, UK',
            'date': datetime.date(2026, 9, 4),
            'time': datetime.time(13, 30),
            'capacity': 60,
            'price': 179,
            'image': 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900&auto=format&fit=crop',
            'status': 'cancelled',
        },
    ]

    events = []
    created_events = 0
    for spec in event_specs:
        event, created = Event.objects.get_or_create(
            title=spec['title'],
            defaults={**spec, 'created_by': admin},
        )
        if not created:
            for key, value in spec.items():
                setattr(event, key, value)
            event.created_by = admin
            event.save()
        else:
            created_events += 1
        events.append(event)
    print(f'      Ready {len(events)} demo events ({created_events} newly created).')

    participant_specs = [
        {'first_name': 'Alice', 'last_name': 'Martin', 'email': 'alice@example.com', 'organization': 'TechCorp', 'phone': '+33 6 10 20 30 40', 'user_email': 'alice@example.com'},
        {'first_name': 'Bob', 'last_name': 'Dupont', 'email': 'bob@example.com', 'organization': 'WebAgency', 'phone': '+33 6 11 22 33 44', 'user_email': 'bob@example.com'},
        {'first_name': 'Carol', 'last_name': 'Leroy', 'email': 'carol@example.com', 'organization': 'StartupHub', 'phone': '+33 6 12 23 34 45', 'user_email': 'carol@example.com'},
        {'first_name': 'David', 'last_name': 'Morel', 'email': 'david@example.com', 'organization': 'ProductLab', 'phone': '+33 6 13 24 35 46', 'user_email': 'david@example.com'},
        {'first_name': 'Emma', 'last_name': 'Petit', 'email': 'emma@example.com', 'organization': 'DesignWorks', 'phone': '+33 6 14 25 36 47', 'user_email': 'emma@example.com'},
        {'first_name': 'Fatou', 'last_name': 'Diallo', 'email': 'fatou@example.com', 'organization': 'MarketPulse', 'phone': '+33 6 15 26 37 48', 'user_email': None},
        {'first_name': 'Gavin', 'last_name': 'Rossi', 'email': 'gavin@example.com', 'organization': 'CloudNine', 'phone': '+44 7700 900111', 'user_email': None},
        {'first_name': 'Hana', 'last_name': 'Nakamura', 'email': 'hana@example.com', 'organization': 'AI Studio', 'phone': '+81 90 1234 5678', 'user_email': None},
    ]

    participants = []
    created_participants = 0
    for spec in participant_specs:
        user = User.objects.filter(email=spec['user_email']).first() if spec['user_email'] else None
        participant, created = Participant.objects.get_or_create(
            email=spec['email'],
            defaults={
                'first_name': spec['first_name'],
                'last_name': spec['last_name'],
                'phone': spec['phone'],
                'organization': spec['organization'],
                'user': user,
            },
        )
        if not created:
            participant.first_name = spec['first_name']
            participant.last_name = spec['last_name']
            participant.phone = spec['phone']
            participant.organization = spec['organization']
            participant.user = user
            participant.save()
        else:
            created_participants += 1
        participants.append(participant)
    print(f'      Ready {len(participants)} demo participants ({created_participants} newly created).')

    registration_specs = [
        (participants[0], events[0], 'vip', 'confirmed'),
        (participants[1], events[0], 'standard', 'confirmed'),
        (participants[2], events[0], 'online', 'waitlisted'),
        (participants[0], events[2], 'standard', 'confirmed'),
        (participants[3], events[1], 'vip', 'confirmed'),
        (participants[4], events[1], 'standard', 'confirmed'),
        (participants[5], events[3], 'vip', 'confirmed'),
        (participants[6], events[4], 'standard', 'confirmed'),
        (participants[7], events[4], 'online', 'waitlisted'),
        (participants[2], events[5], 'standard', 'cancelled'),
        (participants[1], events[3], 'vip', 'confirmed'),
        (participants[4], events[0], 'online', 'confirmed'),
    ]

    created_registrations = 0
    for participant, event, ticket_type, status in registration_specs:
        registration, created = Registration.objects.get_or_create(
            participant=participant,
            event=event,
            defaults={'ticket_type': ticket_type, 'status': status},
        )
        if not created:
            registration.ticket_type = ticket_type
            registration.status = status
            registration.save()
        else:
            created_registrations += 1
    print(f'      Ready {len(registration_specs)} demo registrations ({created_registrations} newly created).')


if __name__ == '__main__':
    run_migrations()
    create_superuser()
    create_demo_users()
    load_sample_data()
    print('\n Setup complete!')
    print('\n  Admin panel:   http://localhost:8000/admin/')
    print('  API base URL:  http://localhost:8000/api/')
    print('\n  Test users:')
    print('    admin@example.com  / admin123   (role: admin)')
    print('    alice@example.com  / alice123   (role: user)')
    print('    bob@example.com    / bob123     (role: user)')
    print('    carol@example.com  / carol123   (role: user)')
    print('\n  Run the server:  python manage.py runserver')
