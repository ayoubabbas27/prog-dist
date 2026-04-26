from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Event, Participant, Registration


class UserPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'role', 'first_name', 'last_name')
        read_only_fields = ('id', 'role')


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('email', 'username', 'first_name', 'last_name', 'password', 'password_confirm', 'role')

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'role', 'first_name', 'last_name', 'is_active', 'date_joined')
        read_only_fields = ('id', 'date_joined')


class EventListSerializer(serializers.ModelSerializer):
    registered_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    organizer = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = (
            'id', 'title', 'description', 'category', 'location', 'date', 'time',
            'capacity', 'price', 'image', 'status', 'registered_count', 'is_full',
            'organizer', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'registered_count', 'is_full', 'organizer')

    def get_organizer(self, obj):
        if not obj.created_by:
            return ''
        full_name = obj.created_by.get_full_name().strip()
        return full_name or obj.created_by.username or obj.created_by.email


class EventDetailSerializer(serializers.ModelSerializer):
    registered_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    created_by = UserPublicSerializer(read_only=True)
    organizer = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = (
            'id', 'title', 'description', 'category', 'location', 'date', 'time',
            'capacity', 'price', 'image', 'status', 'registered_count', 'is_full',
            'created_by', 'organizer', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at', 'registered_count', 'is_full', 'created_by', 'organizer')

    def get_organizer(self, obj):
        if not obj.created_by:
            return ''
        full_name = obj.created_by.get_full_name().strip()
        return full_name or obj.created_by.username or obj.created_by.email


class EventWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ('title', 'description', 'category', 'location', 'date', 'time', 'capacity', 'price', 'image', 'status')

    def validate_capacity(self, value):
        if value < 0:
            raise serializers.ValidationError('Capacity cannot be negative.')
        return value

    def validate_status(self, value):
        valid = [c[0] for c in Event.STATUS_CHOICES]
        if value not in valid:
            raise serializers.ValidationError(f'Status must be one of: {valid}')
        return value


class ParticipantSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = Participant
        fields = (
            'id', 'first_name', 'last_name', 'full_name', 'email',
            'phone', 'organization', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'full_name', 'created_at', 'updated_at')

    def validate_email(self, value):
        return value.lower().strip()


class RegistrationSerializer(serializers.ModelSerializer):
    participant = ParticipantSerializer(read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    event_date = serializers.DateField(source='event.date', read_only=True)

    class Meta:
        model = Registration
        fields = (
            'id', 'participant', 'event', 'event_title', 'event_date',
            'ticket_type', 'status', 'notes', 'registered_at', 'updated_at',
        )
        read_only_fields = ('id', 'registered_at', 'updated_at', 'participant', 'event_title', 'event_date')


class RegistrationWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Registration
        fields = ('participant', 'event', 'ticket_type', 'status', 'notes')

    def validate(self, attrs):
        participant = attrs.get('participant')
        event = attrs.get('event')
        if participant and event:
            if Registration.objects.filter(participant=participant, event=event).exists():
                raise serializers.ValidationError(
                    'This participant is already registered for this event.'
                )
        return attrs


class RegistrationStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Registration
        fields = ('status', 'notes', 'ticket_type')


class DashboardSerializer(serializers.Serializer):
    total_events = serializers.IntegerField()
    upcoming_events = serializers.IntegerField()
    total_participants = serializers.IntegerField()
    total_registrations = serializers.IntegerField()
    recent_events = EventListSerializer(many=True)
