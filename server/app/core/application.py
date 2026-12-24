from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException
from ..core.middlewares import RequestTimingMiddleware


from ..core.exceptions import (
    AppException,
    app_exception_handler,
    validation_exception_handler,
    http_exception_handler,
    unhandled_exception_handler,
)
from ..features.users.routes import router as user_router
from ..features.polls.routes import router as poll_router
from ..features.admin.routes import router as admin_router
from ..features.notifications.routes import router as notifications_router


def create_app():
    app = FastAPI()

    app.include_router(prefix="/api", router=user_router, tags=["Users"])
    app.include_router(prefix="/api", router=poll_router, tags=["Polls"])
    app.include_router(prefix="/api", router=admin_router, tags=["Admin"])
    app.include_router(
        prefix="/api", router=notifications_router, tags=["Notifications"]
    )

    app.add_middleware(  # Adding CORS middleware to the FAST API app
        CORSMiddleware,
        allow_origins=["http://localhost:8001"],
        allow_headers=[
            "*"
        ],  # Specifies which request headers the browser is allowed to send
        allow_methods=[
            "*"
        ],  # Specifies which HTTP methods are permitted for cross-origin requests
        allow_credentials=True,  # For credentialed CORS requests, browsers require a specific allowed origin rather than a wildcard origin
    )

    app.add_middleware(RequestTimingMiddleware)

    app.add_exception_handler(
        AppException,
        app_exception_handler,
    )

    app.add_exception_handler(
        RequestValidationError,
        validation_exception_handler,
    )

    app.add_exception_handler(
        StarletteHTTPException,
        http_exception_handler,
    )

    app.add_exception_handler(
        Exception,
        unhandled_exception_handler,
    )

    return app
