from fastapi import Request, status
from fastapi.responses import JSONResponse
from ...schemas.http import APIError, APIErrorResponse
from fastapi.exceptions import RequestValidationError
from .exceptions import AppException, ErrorCode
from starlette.exceptions import HTTPException as StarletteHTTPException


async def app_exception_handler(
    request: Request,
    exc: AppException,
):
    response = APIErrorResponse(
        error=APIError(
            code=exc.code.value,
            message=exc.message,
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

    response = APIErrorResponse(
        error=APIError(
            code=ErrorCode.VALIDATION_ERROR,
            message="Request validation failed.",
            details=errors,
        )
    )

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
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

    response = APIErrorResponse(
        error=APIError(
            code=ErrorCode.INTERNAL_SERVER_ERROR,
            message="An unexpected error occurred.",
        )
    )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=response.model_dump(mode="json"),
    )
