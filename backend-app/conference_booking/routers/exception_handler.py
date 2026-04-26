from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is not None:
        error_detail = response.data

        if isinstance(error_detail, dict):
            message_parts = []
            for key, value in error_detail.items():
                if isinstance(value, list):
                    message_parts.append(f"{key}: {' '.join(str(v) for v in value)}")
                else:
                    message_parts.append(str(value))
            message = ' | '.join(message_parts)
        elif isinstance(error_detail, list):
            message = ' '.join(str(item) for item in error_detail)
        else:
            message = str(error_detail)

        response.data = {
            'error': True,
            'message': message,
            'details': error_detail,
        }

    return response
