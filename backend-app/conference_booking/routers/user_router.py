from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from conference_booking.services import user_service
from conference_booking.serializers import UserDetailSerializer
from conference_booking.routers.permissions import IsAdminRole


@api_view(['GET'])
@permission_classes([IsAdminRole])
def list_users(request):
    users = user_service.get_all_users()
    serializer = UserDetailSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def user_detail(request, user_id):
    if request.method == 'GET':
        if not request.user.is_admin and request.user.pk != user_id:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only view your own profile.')
        user = user_service.get_user_by_id(user_id)
        serializer = UserDetailSerializer(user)
        return Response(serializer.data)

    elif request.method == 'PATCH':
        user = user_service.update_user(user_id, request.user, **request.data)
        serializer = UserDetailSerializer(user)
        return Response(serializer.data)

    elif request.method == 'DELETE':
        user_service.delete_user(user_id, request.user)
        return Response(status=status.HTTP_204_NO_CONTENT)
