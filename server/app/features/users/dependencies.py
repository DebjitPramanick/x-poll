from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request
from jose import JWTError
from sqlalchemy import select

from ...utils.date import get_now
from .enums import UserRole
from .models import User, UserSession
from .utils import decode_access_token
from ...services.exception_handler import (
    AuthenticationException,
    InsufficientPermissionException,
)
from ...services.database import db_dependency


def get_current_user(request: Request, db: db_dependency):
    token = request.cookies.get("access_token")

    if not token:
        raise AuthenticationException()

    try:
        print(token)
        payload = decode_access_token(token)

        user_id = payload.sub
        session_id = payload.sid
        token_type = payload.type

        print(payload.model_dump())

        if not user_id or token_type != "access":
            raise HTTPException(status_code=401, detail="Invalid access token")

    except JWTError as e:
        print(e)
        raise HTTPException(status_code=401, detail="Invalid or expired access token")

    now = get_now()
    active_session = db.scalar(
        select(UserSession).where(
            UserSession.id == session_id,
            UserSession.user_id == user_id,
            UserSession.revoked_at.is_(None),
            UserSession.expires_at > now,
        )
    )

    if not active_session:
        raise HTTPException(
            status_code=401,
            detail="Session is invalid, expired, or revoked",
        )

    user = db.scalar(select(User).where(User.id == user_id))

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user


def require_roles(*roles: UserRole):
    async def role_checker(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise InsufficientPermissionException()

        return user

    return role_checker
