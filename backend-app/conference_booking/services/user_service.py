from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from conference_booking.models import User
from conference_booking.repositories import user_repository


def get_all_users():
    return user_repository.get_all_users()


def get_user_by_id(user_id):
    user = user_repository.get_user_by_id(user_id)
    if user is None:
        raise NotFound(f'User with ID {user_id} not found.')
    return user


def register_user(email, username, password, first_name='', last_name='', role=User.ROLE_USER):
    if user_repository.user_exists_by_email(email):
        raise ValidationError({'email': 'A user with this email already exists.'})

    if role not in [User.ROLE_ADMIN, User.ROLE_USER]:
        raise ValidationError({'role': f'Role must be one of: {User.ROLE_ADMIN}, {User.ROLE_USER}.'})

    user = user_repository.create_user(
        email=email,
        username=username,
        password=password,
        first_name=first_name,
        last_name=last_name,
        role=role,
    )
    if user.role == User.ROLE_USER:
        from conference_booking.services import participant_service
        participant_service.get_or_create_participant_for_user(user)
    return user


def update_user(user_id, requesting_user, **fields):
    user = get_user_by_id(user_id)

    if requesting_user.pk != user.pk and not requesting_user.is_admin:
        raise PermissionDenied('You can only update your own profile.')

    if 'role' in fields and not requesting_user.is_admin:
        raise PermissionDenied('Only admins can change user roles.')

    allowed_fields = {'first_name', 'last_name', 'username', 'password', 'role', 'is_active'}
    filtered = {k: v for k, v in fields.items() if k in allowed_fields}

    return user_repository.update_user(user, **filtered)


def delete_user(user_id, requesting_user):
    if not requesting_user.is_admin:
        raise PermissionDenied('Only admins can delete users.')

    user = get_user_by_id(user_id)

    if requesting_user.pk == user.pk:
        raise ValidationError('You cannot delete your own account.')

    user_repository.delete_user(user)
