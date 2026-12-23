from dataclasses import dataclass
from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session

from ...core.exceptions.exceptions import AppException, ErrorCode
from ...utils.date import get_now
from .models import User, UserSession
from .repository import AsyncUserRepository, UserRepository
from .schemas import UserLogin, UserRoleUpdate, UserSignup
from .utils import (
    generate_access_token,
    generate_refresh_token,
    get_avatar_url,
    hash_password,
    hash_refresh_token,
    verify_password,
)


@dataclass(frozen=True)
class AuthResult:
    user: User
    access_token: str
    access_expires_at: datetime
    refresh_token: str
    refresh_expires_at: datetime


class UserService:
    """User and session workflows."""

    def __init__(self, db: Session):
        self.db = db
        self.repository = UserRepository(db)

    def signup(self, payload: UserSignup) -> AuthResult:
        with self.db.begin():
            if self.repository.get_by_email(payload.email):
                raise AppException(
                    code=ErrorCode.INVALID_CREDENTIALS,
                    message="An account with this email already exists.",
                )

            user = self.repository.create_user(
                User(
                    name=payload.name,
                    email=payload.email,
                    password=hash_password(payload.password.get_secret_value()),
                    avatar_url=get_avatar_url(payload.name),
                )
            )
            refresh_token, refresh_expires_at = generate_refresh_token()
            session = self.repository.create_session(
                UserSession(
                    user_id=user.id,
                    refresh_token_hash=hash_refresh_token(refresh_token),
                    expires_at=refresh_expires_at,
                    revoked_at=None,
                    created_at=get_now(),
                )
            )
            access_token, access_expires_at = generate_access_token(
                user_id=user.id, session_id=session.id, role=user.role
            )

        return AuthResult(
            user, access_token, access_expires_at, refresh_token, refresh_expires_at
        )

    def login(self, payload: UserLogin) -> AuthResult:
        with self.db.begin():
            user = self.repository.get_by_email(payload.email)
            if not user or not verify_password(
                payload.password.get_secret_value(), user.password
            ):
                raise AppException(
                    code=ErrorCode.INVALID_CREDENTIALS,
                    message="Invalid email or password",
                )

            refresh_token, refresh_expires_at = generate_refresh_token()
            session = self.repository.create_session(
                UserSession(
                    user_id=user.id,
                    refresh_token_hash=hash_refresh_token(refresh_token),
                    expires_at=refresh_expires_at,
                    revoked_at=None,
                    created_at=get_now(),
                )
            )
            access_token, access_expires_at = generate_access_token(
                user_id=user.id, session_id=session.id, role=user.role
            )

        return AuthResult(
            user, access_token, access_expires_at, refresh_token, refresh_expires_at
        )

    def logout(self, refresh_token: str | None) -> None:
        if not refresh_token:
            return
        with self.db.begin():
            session = self.repository.get_active_session_by_refresh_hash(
                hash_refresh_token(refresh_token)
            )
            if session:
                session.revoked_at = get_now()
                self.repository.flush()

    def refresh(self, refresh_token: str) -> AuthResult:
        with self.db.begin():
            session = self.repository.get_session_by_refresh_hash(
                hash_refresh_token(refresh_token)
            )
            if not session:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND,
                    message="User session not found.",
                )

            now = get_now()
            if session.revoked_at is not None:
                raise AppException(
                    code=ErrorCode.SESSION_EXPIRED,
                    message="Session has been revoked.",
                )
            if session.expires_at <= now:
                raise AppException(
                    code=ErrorCode.SESSION_EXPIRED,
                    message="Session has expired.",
                )

            user = self.repository.get_by_id(session.user_id)
            if not user:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND, message="User not found."
                )

            new_refresh_token, refresh_expires_at = generate_refresh_token()
            access_token, access_expires_at = generate_access_token(
                user_id=user.id, session_id=session.id, role=user.role
            )
            session.refresh_token_hash = hash_refresh_token(new_refresh_token)
            session.expires_at = refresh_expires_at
            self.repository.flush()

        return AuthResult(
            user,
            access_token,
            access_expires_at,
            new_refresh_token,
            refresh_expires_at,
        )

    def get_users(self) -> list[User]:
        return self.repository.list_users()

    def search_users(self, query: str) -> list[User]:
        normalized_query = query.strip()
        if not normalized_query:
            return []
        return self.repository.search_users(normalized_query)

    def update_role(self, user_id: str, payload: UserRoleUpdate) -> User:
        with self.db.begin():
            user = self.repository.get_by_id(user_id)
            if not user:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND, message="User is not found."
                )
            if user.role == payload.role:
                raise AppException(
                    code=ErrorCode.OPERATION_NOT_ALLOWED,
                    message=f"User role is already {payload.role.value}.",
                )
            user.role = payload.role
            self.repository.flush()
        return user


class AsyncUserService:
    """Async user workflows used by async request dependencies."""

    def __init__(self, db: AsyncSession):
        self.repository = AsyncUserRepository(db)

    async def get_active_session_with_user(
        self, session_id: str, user_id: str
    ) -> tuple[UserSession, User | None] | None:
        return await self.repository.get_active_session_with_user(
            session_id=session_id,
            user_id=user_id,
            now=get_now(),
        )
