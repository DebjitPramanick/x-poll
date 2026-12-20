from fastapi import Request
from ..schemas.http import APIResponse, ErrorCode

class AppException(Exception):
    def __init__(
        self,
        message: str,
        error_code: str
    ):
        self.message = message
        self.error_code = error_code

        super().__init__(message)

def app_exception_handler(request: Request, exc: AppException):
    return APIResponse(
        message=str(exc),
        error_code=ErrorCode.PRODUCT_NOT_FOUND
    )