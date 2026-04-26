from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from conference_booking.services import registration_service
from conference_booking.serializers import RegistrationSerializer, RegistrationStatusSerializer
from conference_booking.routers.permissions import IsViewerOrAdmin, IsAdminRole


@api_view(['GET', 'POST'])
@permission_classes([IsViewerOrAdmin])
def registration_list(request):
    if request.method == 'GET':
        registrations = registration_service.get_visible_registrations(request.user)
        serializer = RegistrationSerializer(registrations, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        participant_id = request.data.get('participant')
        event_id = request.data.get('event')
        ticket_type = request.data.get('ticket_type', request.data.get('ticketType', 'standard'))
        notes = request.data.get('notes', '')

        if not event_id:
            return Response(
                {'error': True, 'message': 'event is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        registration = registration_service.register_participant_to_event(
            requesting_user=request.user,
            participant_id=participant_id,
            event_id=event_id,
            ticket_type=ticket_type,
            notes=notes,
        )
        return Response(RegistrationSerializer(registration).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsViewerOrAdmin])
def registration_detail(request, registration_id):
    if request.method == 'GET':
        registration = registration_service.get_registration_by_id_for_user(registration_id, request.user)
        return Response(RegistrationSerializer(registration).data)

    if request.method == 'PATCH':
        serializer = RegistrationStatusSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        registration = registration_service.update_registration_status(
            registration_id=registration_id,
            requesting_user=request.user,
            status=data.get('status', registration_service.get_registration_by_id(registration_id).status),
            notes=data.get('notes'),
            ticket_type=data.get('ticket_type'),
        )
        return Response(RegistrationSerializer(registration).data)

    if request.method == 'DELETE':
        registration_service.delete_registration(registration_id, request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAdminRole])
def cancel_registration(request, registration_id):
    registration = registration_service.cancel_registration(registration_id, request.user)
    return Response(RegistrationSerializer(registration).data)
