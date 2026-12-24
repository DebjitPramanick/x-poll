from .schemas.http import APIResponse
from .core.logging import setup_logging
from .core.application import create_app

app = create_app()

setup_logging()


@app.get("/")
def welcome():
    return APIResponse(message="Hola! Welcome to X-Poll server.")


@app.get("/healthz")
def check_health():
    return APIResponse(message="API is running")
