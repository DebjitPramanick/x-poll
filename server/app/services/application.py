from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from ..services.exception_handler import AppException, app_exception_handler
from ..features.users import router as user_router

def create_app():
    app = FastAPI()

    app.include_router(prefix="/api", router=user_router, tags=["Users"])

    app.add_middleware( # Adding CORS middleware to the FAST API app
        CORSMiddleware,
            allow_origins=[
                "http://localhost:3000"
            ],
            allow_headers=["*"], # Specifies which request headers the browser is allowed to send
            allow_methods=["*"], # Specifies which HTTP methods are permitted for cross-origin requests
            allow_credentials=True # For credentialed CORS requests, browsers require a specific allowed origin rather than a wildcard origin
    )

    app.add_exception_handler(
        AppException,
        app_exception_handler
    )

    return app