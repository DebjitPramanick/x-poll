from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ...core.pagination.params import PaginationParams
from ...core.pagination.service import paginate

from .models import User, UserSession


class UserRepository:
    """Database access for users and their sessions."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_email(self, email: str) -> User | None:
        return self.db.scalar(select(User).where(User.email == email))

    def get_by_id(self, user_id: str) -> User | None:
        return self.db.scalar(select(User).where(User.id == user_id))

    def get_session_by_refresh_hash(self, token_hash: str) -> UserSession | None:
        return self.db.scalar(
            select(UserSession).where(UserSession.refresh_token_hash == token_hash)
        )

    def get_active_session_by_refresh_hash(self, token_hash: str) -> UserSession | None:
        return self.db.scalar(
            select(UserSession).where(
                UserSession.refresh_token_hash == token_hash,
                UserSession.revoked_at.is_(None),
            )
        )

    def get_all_users(self, params: PaginationParams):
        statement = select(User)

        return paginate(
            self.db,
            statement,
            params,
            sort_column=User.created_at,
            tie_breaker=User.id,
        )

    def create_user(self, user: User) -> User:
        self.db.add(user)
        self.db.flush()
        return user

    def create_session(self, session: UserSession) -> UserSession:
        self.db.add(session)
        self.db.flush()
        return session

    def list_users(self) -> list[User]:
        return list(self.db.scalars(select(User)).all())

    def search_users(self, query: str) -> list[User]:
        escaped_query = (
            query.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        )
        pattern = f"%{escaped_query}%"
        statement = (
            select(User)
            .where(
                or_(
                    User.name.ilike(pattern, escape="\\"),
                    User.email.ilike(pattern, escape="\\"),
                )
            )
            .order_by(User.name, User.id)
            .limit(10)
        )
        return list(self.db.scalars(statement).all())

    def flush(self) -> None:
        self.db.flush()
