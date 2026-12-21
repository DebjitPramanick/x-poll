from .schemas.http import APIResponse
from .core.application import create_app

app = create_app()


@app.get("/health")
def check_health():
    return APIResponse(message="API is running")
