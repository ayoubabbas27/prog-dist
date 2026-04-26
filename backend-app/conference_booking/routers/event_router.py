from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from conference_booking.services import event_service, registration_service
from conference_booking.serializers import (
    EventListSerializer, EventDetailSerializer,
    EventWriteSerializer, RegistrationSerializer,
)
from conference_booking.routers.permissions import IsViewerOrAdmin
from conference_booking.routers.permissions import IsAdminRole


@api_view(['GET', 'POST'])
@permission_classes([IsViewerOrAdmin])
def event_list(request):
    if request.method == 'GET':
        filters = {}
        if request.query_params.get('date'):
            filters['date'] = request.query_params['date']
        if request.query_params.get('date_from'):
            filters['date_from'] = request.query_params['date_from']
        if request.query_params.get('date_to'):
            filters['date_to'] = request.query_params['date_to']
        if request.query_params.get('status'):
            filters['status'] = request.query_params['status']

        events = event_service.get_all_events(filters=filters or None)
        serializer = EventListSerializer(events, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = EventWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        event = event_service.create_event(
            requesting_user=request.user,
            title=data['title'],
            date=data['date'],
            description=data.get('description', ''),
            location=data.get('location', ''),
            time=data.get('time'),
            capacity=data.get('capacity', 0),
            status=data.get('status', 'upcoming'),
        )
        return Response(EventDetailSerializer(event).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsViewerOrAdmin])
def event_detail(request, event_id):
    if request.method == 'GET':
        event = event_service.get_event_by_id(event_id)
        serializer = EventDetailSerializer(event)
        return Response(serializer.data)

    elif request.method == 'PATCH':
        serializer = EventWriteSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        event = event_service.update_event(event_id, request.user, **data)
        return Response(EventDetailSerializer(event).data)

    elif request.method == 'DELETE':
        event_service.delete_event(event_id, request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_event_list(request):
    filters = {}
    if request.query_params.get('date'):
        filters['date'] = request.query_params['date']
    if request.query_params.get('date_from'):
        filters['date_from'] = request.query_params['date_from']
    if request.query_params.get('date_to'):
        filters['date_to'] = request.query_params['date_to']
    if request.query_params.get('status'):
        filters['status'] = request.query_params['status']

    events = event_service.get_all_events(filters=filters or None)
    serializer = EventListSerializer(events, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_event_detail(request, event_id):
    event = event_service.get_event_by_id(event_id)
    serializer = EventDetailSerializer(event)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def event_registrations(request, event_id):
    registrations = registration_service.get_registrations_for_event(event_id)
    serializer = RegistrationSerializer(registrations, many=True)
    return Response(serializer.data)
