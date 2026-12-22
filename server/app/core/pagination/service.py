from sqlalchemy.orm import Session

from .params import PaginationParams
from .strategies import paginate_offset, paginate_cursor


def paginate(
    db: Session,
    statement,
    params: PaginationParams,
    *,
    sort_column=None,
    tie_breaker=None,
):
    if params.mode == "offset":
        return paginate_offset(
            db=db,
            statement=statement,
            page=params.page,
            limit=params.limit,
        )

    if sort_column is None or tie_breaker is None:
        raise ValueError("Cursor pagination requires sort_column and tie_breaker")

    return paginate_cursor(
        db=db,
        statement=statement,
        limit=params.limit,
        cursor=params.cursor,
        sort_column=sort_column,
        tie_breaker=tie_breaker,
    )
