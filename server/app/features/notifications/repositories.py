from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session, joinedload

from ...core.pagination import PaginationParams, paginate
from .models import Notification
from .schemas import NotificationCreate


class NotificationRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: NotificationCreate) -> Notification:
        notification = Notification(
            recipient_id=payload.recipient_id,
            actor_id=payload.actor_id,
            type=payload.type,
            content=payload.content,
            metadata_=payload.metadata,
        )
        self.db.add(notification)
        self.db.flush()
        return notification

    def get_all(
        self, recipient_id: str, params: PaginationParams
    ):
        statement = (
            select(Notification)
            .options(joinedload(Notification.actor))
            .where(Notification.recipient_id == recipient_id)
        )
        return paginate(
            self.db,
            statement,
            params,
            sort_column=Notification.created_at,
            tie_breaker=Notification.id,
        )

    def get_unread_count(self, recipient_id: str) -> int:
        query = (
            select(func.count())
            .select_from(Notification)
            .where(
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
        )
        return self.db.scalar(query) or 0

    def mark_as_read(self, notification_id: str, recipient_id: str) -> bool:
        query = (
            update(Notification)
            .where(
                Notification.id == notification_id,
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
            .values(read_at=func.now())
        )
        result = self.db.execute(query)
        return bool(result.rowcount)

    def mark_all_as_read(self, recipient_id: str) -> int:
        query = (
            update(Notification)
            .where(
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
            .values(read_at=func.now())
        )
        result = self.db.execute(query)
        return result.rowcount or 0

    def delete(self, notification_id: str, recipient_id: str) -> bool:
        query = delete(Notification).where(
            Notification.id == notification_id,
            Notification.recipient_id == recipient_id,
        )
        result = self.db.execute(query)
        return bool(result.rowcount)
