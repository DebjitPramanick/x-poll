from .schemas.http import APIResponse
from .core.logging import setup_logging
from .core.application import create_app

app = create_app()

setup_logging()


@app.get("/healthz")
def check_health():
    return APIResponse(message="API is running")
