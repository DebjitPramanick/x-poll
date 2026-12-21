from enum import StrEnum

from fastapi import status


class ErrorCode(StrEnum):
    # Authentication & authorization
    USER_NOT_AUTHENTICATED = "USER_NOT_AUTHENTICATED"
    INVALID_ACCESS_TOKEN = "INVALID_ACCESS_TOKEN"
    ACCESS_TOKEN_EXPIRED = "ACCESS_TOKEN_EXPIRED"
    SESSION_EXPIRED = "SESSION_EXPIRED"
    INSUFFICIENT_PERMISSION = "INSUFFICIENT_PERMISSION"
    INVALID_CREDENTIALS = "INVALID_CREDENTIALS"
    REFRESH_TOKEN_MISSING = "REFRESH_TOKEN_MISSING"

    # Resources
    RESOURCE_NOT_FOUND = "RESOURCE_NOT_FOUND"
    RESOURCE_ALREADY_EXISTS = "RESOURCE_ALREADY_EXISTS"

    # Validation & business logic
    VALIDATION_ERROR = "VALIDATION_ERROR"
    BUSINESS_RULE_VIOLATION = "BUSINESS_RULE_VIOLATION"
    OPERATION_NOT_ALLOWED = "OPERATION_NOT_ALLOWED"

    # General
    INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR"
    HTTP_ERROR = "HTTP_ERROR"


ERROR_STATUS_MAP = {
    ErrorCode.USER_NOT_AUTHENTICATED: status.HTTP_401_UNAUTHORIZED,
    ErrorCode.SESSION_EXPIRED: status.HTTP_401_UNAUTHORIZED,
    ErrorCode.ACCESS_TOKEN_EXPIRED: status.HTTP_401_UNAUTHORIZED,
    ErrorCode.INVALID_ACCESS_TOKEN: status.HTTP_401_UNAUTHORIZED,
    ErrorCode.INVALID_CREDENTIALS: status.HTTP_409_CONFLICT,
    ErrorCode.REFRESH_TOKEN_MISSING: status.HTTP_401_UNAUTHORIZED,
    ErrorCode.INSUFFICIENT_PERMISSION: status.HTTP_403_FORBIDDEN,
    ErrorCode.RESOURCE_NOT_FOUND: status.HTTP_404_NOT_FOUND,
    ErrorCode.RESOURCE_ALREADY_EXISTS: status.HTTP_409_CONFLICT,
    ErrorCode.VALIDATION_ERROR: status.HTTP_422_UNPROCESSABLE_CONTENT,
    ErrorCode.BUSINESS_RULE_VIOLATION: status.HTTP_400_BAD_REQUEST,
    ErrorCode.OPERATION_NOT_ALLOWED: status.HTTP_400_BAD_REQUEST,
    ErrorCode.INTERNAL_SERVER_ERROR: status.HTTP_500_INTERNAL_SERVER_ERROR,
    ErrorCode.HTTP_ERROR: status.HTTP_400_BAD_REQUEST,
}


class AppException(Exception):
    def __init__(
        self,
        message: str,
        code: ErrorCode,
        status_code: int | None = None,
        details: list | dict | None = None,
    ):
        self.message = message
        self.code = code
        self.status_code = (
            status_code if status_code is not None else ERROR_STATUS_MAP[code]
        )
        self.details = details

        super().__init__(message)
