from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from conference_booking.services import registration_service
from conference_booking.serializers import DashboardSerializer
from conference_booking.routers.permissions import IsViewerOrAdmin


@api_view(['GET'])
@permission_classes([IsViewerOrAdmin])
def dashboard(request):
    stats = registration_service.get_dashboard_stats()
    serializer = DashboardSerializer(stats)
    return Response(serializer.data)
