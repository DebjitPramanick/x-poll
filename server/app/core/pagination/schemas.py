from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class OffsetPage(BaseModel, Generic[T]):
    items: list[T]
    page: int
    limit: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool


class CursorPage(BaseModel, Generic[T]):
    items: list[T]
    limit: int
    next_cursor: str | None
    has_next: bool
