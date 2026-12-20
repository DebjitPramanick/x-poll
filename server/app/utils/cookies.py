from datetime import datetime
from typing import Optional

from fastapi import Response

from .date import get_now


def set_cookie(
    response: Response,
    key: str,
    value: str,
    *,
    max_age: Optional[int] = None,
    expires: Optional[datetime | str] = None,
    path: str = "/",
    domain: Optional[str] = None,
    secure: bool = True,
    httponly: bool = True,
    samesite: str = "lax",
):

    now = get_now()

    max_age = (
        max(
            0,
            int((expires - now).total_seconds()),
        )
        if expires
        else None
    )

    response.set_cookie(
        key=key,
        value=value,
        max_age=max_age,
        expires=expires,
        path=path,
        domain=domain,
        secure=secure,
        httponly=httponly,
        samesite=samesite,
    )


def delete_cookie(
    response: Response,
    key: str,
    *,
    path: str = "/",
    domain: Optional[str] = None,
    secure: bool = True,
    httponly: bool = True,
    samesite: str = "lax",
):
    response.delete_cookie(
        key=key,
        path=path,
        domain=domain,
        secure=secure,
        httponly=httponly,
        samesite=samesite,
    )
