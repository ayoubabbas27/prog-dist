from django.contrib.auth.hashers import make_password
from conference_booking.models import User


def get_all_users():
    return User.objects.all().order_by('email')


def get_user_by_id(user_id):
    try:
        return User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return None


def get_user_by_email(email):
    try:
        return User.objects.get(email=email.lower().strip())
    except User.DoesNotExist:
        return None


def create_user(email, username, password, first_name='', last_name='', role=User.ROLE_USER):
    user = User(
        email=email.lower().strip(),
        username=username,
        first_name=first_name,
        last_name=last_name,
        role=role,
    )
    user.set_password(password)
    user.save()
    return user


def update_user(user, **fields):
    password = fields.pop('password', None)
    for field, value in fields.items():
        setattr(user, field, value)
    if password:
        user.set_password(password)
    user.save()
    return user


def delete_user(user):
    user.delete()


def user_exists_by_email(email):
    return User.objects.filter(email=email.lower().strip()).exists()
