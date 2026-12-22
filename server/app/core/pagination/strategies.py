from math import ceil
from sqlalchemy import func, select
from sqlalchemy.orm import Session
import base64
import json
from datetime import datetime
from uuid import UUID

from sqlalchemy import and_, or_

from .schemas import OffsetPage, CursorPage


def paginate_offset(
    db: Session,
    statement,
    page: int,
    limit: int,
) -> OffsetPage:
    count_statement = select(func.count()).select_from(
        statement.order_by(None).subquery()
    )

    total = db.scalar(count_statement) or 0

    items = db.scalars(statement.offset((page - 1) * limit).limit(limit)).all()

    total_pages = ceil(total / limit) if total else 0

    return OffsetPage(
        items=list(items),
        page=page,
        limit=limit,
        total=total,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_previous=page > 1,
    )


def decode_value(column, value: str):
    python_type = column.type.python_type

    if python_type is datetime:
        return datetime.fromisoformat(value)

    if python_type is UUID:
        return UUID(value)

    return python_type(value)


def paginate_cursor(
    db: Session,
    statement,
    limit: int,
    cursor: str | None,
    sort_column,
    tie_breaker,
) -> CursorPage:

    if cursor:
        try:
            padded = cursor + "=" * (-len(cursor) % 4)
            payload = json.loads(base64.urlsafe_b64decode(padded).decode())

            sort_value = decode_value(sort_column, payload["sort"])
            tie_value = decode_value(tie_breaker, payload["tie"])
        except (ValueError, KeyError, TypeError):
            raise ValueError("Invalid pagination cursor")

        statement = statement.where(
            or_(
                sort_column < sort_value,
                and_(
                    sort_column == sort_value,
                    tie_breaker < tie_value,
                ),
            )
        )

    items = db.scalars(
        statement.order_by(None)
        .order_by(sort_column.desc(), tie_breaker.desc())
        .limit(limit + 1)
    ).all()

    has_next = len(items) > limit
    items = list(items[:limit])

    next_cursor = None

    if has_next and items:
        last_item = items[-1]

        payload = {
            "sort": (
                getattr(last_item, sort_column.key).isoformat()
                if isinstance(getattr(last_item, sort_column.key), datetime)
                else str(getattr(last_item, sort_column.key))
            ),
            "tie": str(getattr(last_item, tie_breaker.key)),
        }

        next_cursor = (
            base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
        )

    return CursorPage(
        items=items,
        limit=limit,
        next_cursor=next_cursor,
        has_next=has_next,
    )
