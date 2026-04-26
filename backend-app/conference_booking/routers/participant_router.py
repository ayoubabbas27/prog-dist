from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from conference_booking.services import participant_service, registration_service
from conference_booking.serializers import ParticipantSerializer, RegistrationSerializer
from conference_booking.routers.permissions import IsAdminRole


@api_view(['GET', 'POST'])
@permission_classes([IsAdminRole])
def participant_list(request):
    if request.method == 'GET':
        search = request.query_params.get('search')
        participants = participant_service.get_all_participants(search=search)
        serializer = ParticipantSerializer(participants, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = ParticipantSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        participant = participant_service.create_participant(
            requesting_user=request.user,
            first_name=data['first_name'],
            last_name=data['last_name'],
            email=data['email'],
            phone=data.get('phone', ''),
            organization=data.get('organization', ''),
        )
        return Response(ParticipantSerializer(participant).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAdminRole])
def participant_detail(request, participant_id):
    if request.method == 'GET':
        participant = participant_service.get_participant_by_id(participant_id)
        serializer = ParticipantSerializer(participant)
        return Response(serializer.data)

    elif request.method == 'PATCH':
        participant = participant_service.get_participant_by_id(participant_id)
        serializer = ParticipantSerializer(participant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        participant = participant_service.update_participant(
            participant_id, request.user, **data
        )
        return Response(ParticipantSerializer(participant).data)

    elif request.method == 'DELETE':
        participant_service.delete_participant(participant_id, request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def participant_registrations(request, participant_id):
    registrations = registration_service.get_registrations_for_participant(participant_id)
    serializer = RegistrationSerializer(registrations, many=True)
    return Response(serializer.data)
