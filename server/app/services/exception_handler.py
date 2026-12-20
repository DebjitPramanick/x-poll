from fastapi import Request
from ..schemas.http import APIResponse, ErrorCode

class AppException(Exception):
    def __init__(
        self,
        message: str,
        error_code: ErrorCode
    ):
        self.message = message
        self.error_code = error_code

        super().__init__(message)

class AuthenticationException(Exception):
    def __init__(self):
        super().__init__(
            message=f"User is not authenticated.", 
            error_code=ErrorCode.USER_NOT_AUTHENTICATED
        )

class InsufficientPermissionException(Exception):
    def __init__(self):
        super().__init__(
            message=f"User has no permission to access this resource.", 
            error_code=ErrorCode.INSUFFICIENT_PERMISSION
        )

def app_exception_handler(request: Request, exc: AppException):
    return APIResponse(
        message=str(exc.message),
        error_code=str(exc.error_code)
    )