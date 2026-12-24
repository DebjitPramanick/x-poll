from sqlalchemy import select, func, update, delete
from sqlalchemy.orm import Session, selectinload

from ...core.pagination import PaginationParams, paginate

from .schemas import NotificationCreate

from .models import Notification


class AsyncNotificationRepository:
    def __init__(self, db: Session):
        self.db = db

    async def create(
        self,
        payload: NotificationCreate,
    ) -> Notification:
        notification = Notification(**payload.model_dump())

        self.db.add(notification)
        await self.db.flush()

        return notification

    async def get_all(
        self, recipient_id: str, params: PaginationParams
    ) -> list[Notification]:
        statement = (
            select(Notification)
            .options(selectinload(Notification.actor))
            .where(Notification.recipient_id == recipient_id)
            .order_by(
                Notification.created_at.desc(),
                Notification.id.desc(),
            )
        )

        return paginate(
            self.db,
            statement,
            params,
            sort_column=Notification.created_at,
            tie_breaker=Notification.id,
        )

    async def get_unread_count(
        self,
        recipient_id: str,
    ) -> int:
        query = (
            select(func.count())
            .select_from(Notification)
            .where(
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
        )

        return await self.db.scalar(query) or 0

    async def mark_as_read(
        self,
        notification_id: str,
        recipient_id: str,
    ) -> bool:
        query = (
            update(Notification)
            .where(
                Notification.id == notification_id,
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
            .values(read_at=func.now())
        )

        result = await self.db.execute(query)
        return result.rowcount > 0

    async def mark_all_as_read(
        self,
        recipient_id: str,
    ) -> int:
        query = (
            update(Notification)
            .where(
                Notification.recipient_id == recipient_id,
                Notification.read_at.is_(None),
            )
            .values(read_at=func.now())
        )

        result = await self.db.execute(query)
        return result.rowcount or 0

    async def delete(
        self,
        notification_id: str,
        recipient_id: str,
    ) -> bool:
        query = delete(Notification).where(
            Notification.id == notification_id,
            Notification.recipient_id == recipient_id,
        )

        result = await self.db.execute(query)
        return result.rowcount > 0
