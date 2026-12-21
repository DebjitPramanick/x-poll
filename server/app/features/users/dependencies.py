from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request
from jose import ExpiredSignatureError, JWTError
from sqlalchemy import select

from ...core.exceptions import AppException, ErrorCode

from ...utils.date import get_now
from .enums import UserRole
from .models import User, UserSession
from .utils import decode_access_token

from ...core.database import db_dependency


def get_current_user(request: Request, db: db_dependency):
    token = request.cookies.get("access_token")

    if not token:
        raise AppException(
            code=ErrorCode.USER_NOT_AUTHENTICATED, message="User is not authenticated."
        )

    try:
        payload = decode_access_token(token)

        user_id = payload.sub
        session_id = payload.sid
        token_type = payload.type

        if not user_id or token_type != "access":
            raise AppException(
                code=ErrorCode.INVALID_ACCESS_TOKEN,
                message="Invalid access token.",
            )

    except ExpiredSignatureError:
        raise AppException(
            code=ErrorCode.ACCESS_TOKEN_EXPIRED,
            message="Access token has expired.",
        )

    except JWTError:
        raise AppException(
            code=ErrorCode.INVALID_ACCESS_TOKEN,
            message="Invalid or expired access token",
        )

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
        raise AppException(
            code=ErrorCode.SESSION_EXPIRED,
            message="Session is invalid, expired, or revoked.",
        )

    user = db.scalar(select(User).where(User.id == user_id))

    if not user:
        raise AppException(code=ErrorCode.RESOURCE_NOT_FOUND, message="User not found")

    return user


def require_roles(*roles: UserRole):
    async def role_checker(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise AppException(
                code=ErrorCode.INSUFFICIENT_PERMISSION,
                message="User does not have the permission to access this resource.",
            )

        return user

    return role_checker
