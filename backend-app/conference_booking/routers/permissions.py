from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    message = 'Only admin users can perform this action.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin)


class IsUserOrAdmin(BasePermission):
    message = 'Authentication required.'

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


IsViewerOrAdmin = IsUserOrAdmin
