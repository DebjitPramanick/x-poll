import time

import structlog
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = structlog.get_logger(__name__)


class RequestTimingMiddleware(BaseHTTPMiddleware):

    async def dispatch(
        self,
        request: Request,
        call_next,
    ) -> Response:

        start_time = time.perf_counter()

        try:
            response = await call_next(request)

            duration_ms = (time.perf_counter() - start_time) * 1000

            response.headers["X-Process-Time"] = f"{duration_ms:.2f}ms"

            logger.info(
                "REQUEST COMPLETED",
                **{
                    "Method": request.method,
                    "Path": request.url.path,
                    "Status Code": response.status_code,
                    "Duration(ms)": round(duration_ms, 2),
                },
            )

            return response

        except Exception:
            duration_ms = (time.perf_counter() - start_time) * 1000

            logger.exception(
                "REQUEST FAILED",
                **{
                    "Method": request.method,
                    "Path": request.url.path,
                    # "Status Code": response.status_code,
                    "Duration(ms)": round(duration_ms, 2),
                },
            )

            raise
