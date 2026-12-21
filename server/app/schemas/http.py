from enum import Enum
from typing import Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    data: T | None = None
    message: str = "Success"


class APIError(BaseModel):
    code: str
    message: str
    status_code: int
    details: list | dict | None = None


class APIErrorResponse(BaseModel):
    error: APIError
