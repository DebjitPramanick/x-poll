from enum import Enum
from typing import Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")

class ErrorCode(Enum):
    USER_NOT_AUTHENTICATED = "USER_NOT_AUTHENTICATED"
    INSUFFICIENT_PERMISSION = "INSUFFICIENT_PERMISSION"
    USER_NOT_FOUND = "USER_NOT_FOUND"


class APIResponse(BaseModel, Generic[T]):
    data: T | None = None
    message: str | None = None
    error_code: ErrorCode | None = None