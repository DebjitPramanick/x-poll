from typing import Annotated
from fastapi import Depends
from .params import PaginationParams, get_cursor_pagination, get_offset_pagination

cursor_pagination = Annotated[PaginationParams, Depends(get_cursor_pagination)]
offset_pagination = Annotated[PaginationParams, Depends(get_offset_pagination)]
