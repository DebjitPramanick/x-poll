from typing import Annotated

from fastapi import Depends, Request
from jose import ExpiredSignatureError, JWTError
from sqlalchemy import select

from ..features.users.enums import UserRole
from ..features.users.models import User, UserSession
from ..features.users.utils import decode_access_token

from ..features.users.schemas import UserResponse, UserSessionResponse

from ..schemas.auth import AuthContext

from ..core.exceptions import AppException, ErrorCode

from ..utils.date import get_now

from ..core.database import db_dependency


def get_auth_context(request: Request, db: db_dependency) -> AuthContext:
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

    with db.begin():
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

        print(user.polls)

        if not user:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND, message="User not found"
            )

        context = AuthContext(
            user=UserResponse.model_validate(user),
            session=UserSessionResponse.model_validate(active_session),
            access_token=token,
        )

    return context


def require_roles(*roles: UserRole):
    async def role_checker(auth: auth_dependency):
        current_user = auth.user

        print(current_user)

        if current_user.role not in roles:
            raise AppException(
                code=ErrorCode.INSUFFICIENT_PERMISSION,
                message="User does not have the permission.",
            )

        return auth

    return role_checker


auth_dependency = Annotated[AuthContext, Depends(get_auth_context)]

admin_dependency = Annotated[
    AuthContext,
    Depends(require_roles(UserRole.ADMIN)),
]

creator_dependency = Annotated[
    AuthContext,
    Depends(require_roles(UserRole.CREATOR)),
]
