from typing import Annotated, Literal

from fastapi import Query
from pydantic import BaseModel, model_validator

from .constants import (
    DEFAULT_PAGINATION_LIMIT,
    DEFAULT_PAGINATION_PAGE,
)


class PaginationParams(BaseModel):
    mode: Literal["offset", "cursor"] = "offset"
    limit: int = 10

    # Offset parameters
    page: int = 1

    # Cursor parameters
    cursor: str | None = None

    @model_validator(mode="after")
    def validate_params(self):
        if self.limit < 1 or self.limit > 100:
            raise ValueError("Limit must be between 1 and 100")

        if self.page < 1:
            raise ValueError("Page must be greater than 0")

        if self.mode == "offset" and self.cursor is not None:
            raise ValueError("Cursor cannot be used with offset pagination")

        if self.mode == "cursor" and self.page != 1:
            raise ValueError("Page cannot be used with cursor pagination")

        return self


def get_cursor_pagination(
    limit: Annotated[int, Query(ge=1, le=100)] = DEFAULT_PAGINATION_LIMIT,
    cursor: Annotated[str | None, Query()] = None,
) -> PaginationParams:
    return PaginationParams(mode="cursor", limit=limit, cursor=cursor)


def get_offset_pagination(
    limit: Annotated[int, Query(ge=1, le=100)] = DEFAULT_PAGINATION_LIMIT,
    page: Annotated[int, Query(ge=1)] = DEFAULT_PAGINATION_PAGE,
) -> PaginationParams:
    return PaginationParams(mode="offset", limit=limit, page=page)
