from fastapi import Request, status
from fastapi.responses import JSONResponse
from ...schemas.http import APIError, APIErrorResponse
from fastapi.exceptions import RequestValidationError
from .exceptions import ERROR_STATUS_MAP, AppException, ErrorCode
from starlette.exceptions import HTTPException as StarletteHTTPException


async def app_exception_handler(
    request: Request,
    exc: AppException,
):
    response = APIErrorResponse(
        error=APIError(
            code=exc.code.value,
            message=exc.message,
            status_code=exc.status_code,
            details=exc.details,
        )
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=response.model_dump(mode="json"),
    )


async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError,
):
    errors = [
        {
            "field": ".".join(str(x) for x in error["loc"]),
            "message": error["msg"],
        }
        for error in exc.errors()
    ]

    error_code = ErrorCode.VALIDATION_ERROR
    status_code = ERROR_STATUS_MAP[error_code]

    response = APIErrorResponse(
        error=APIError(
            code=error_code,
            message="Request validation failed.",
            status_code=status_code,
            details=errors,
        )
    )

    return JSONResponse(
        status_code=status_code,
        content=response.model_dump(mode="json"),
    )


async def http_exception_handler(
    request: Request,
    exc: StarletteHTTPException,
):
    response = APIErrorResponse(
        error=APIError(
            code=ErrorCode.HTTP_ERROR,
            message=str(exc.detail),
            status_code=exc.status_code,
        )
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=response.model_dump(mode="json"),
        headers=exc.headers,
    )


async def unhandled_exception_handler(
    request: Request,
    exc: Exception,
):
    print(
        "Unhandled exception: %s %s",
        request.method,
        request.url.path,
    )

    error_code = ErrorCode.INTERNAL_SERVER_ERROR
    status_code = ERROR_STATUS_MAP[error_code]

    response = APIErrorResponse(
        error=APIError(
            code=error_code,
            message="An unexpected error occurred.",
            status_code=status_code,
        )
    )

    return JSONResponse(
        status_code=status_code,
        content=response.model_dump(mode="json"),
    )
