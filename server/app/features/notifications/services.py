from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session

from server.app.core.exceptions.exceptions import AppException, ErrorCode

from .repositories import AsyncNotificationRepository
from .schemas import NotificationCreate


class AsyncNotificationService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = AsyncNotificationRepository()

    async def create_notification(
        self,
        payload: NotificationCreate,
    ):
        with self.db.begin():
            notification = await self.repository.create(self.db, payload)
            await self.db.refresh(notification)
            return notification

    async def get_notifications(
        self,
        recipient_id: str,
        limit: int = 20,
        offset: int = 0,
    ):
        return await self.repository.get_all(
            self.db,
            recipient_id,
            limit,
            offset,
        )

    async def get_unread_count(
        self,
        recipient_id: str,
    ) -> int:
        return await self.repository.get_unread_count(
            self.db,
            recipient_id,
        )

    async def mark_as_read(
        self,
        notification_id: str,
        recipient_id: str,
    ) -> bool:
        with self.db.begin():
            updated = await self.repository.mark_as_read(
                self.db,
                notification_id,
                recipient_id,
            )

            if not updated:
                raise AppException(
                    code=ErrorCode.INTERNAL_SERVER_ERROR,
                    message="Failed to mark notification as read. Please try again.",
                )

            return updated

    async def mark_all_as_read(
        self,
        recipient_id: str,
    ) -> int:
        with self.db.begin():
            count = await self.repository.mark_all_as_read(
                self.db,
                recipient_id,
            )
            return count

    async def delete_notification(
        self,
        notification_id: str,
        recipient_id: str,
    ) -> bool:
        with self.db.begin():
            deleted = await self.repository.delete(
                self.db,
                notification_id,
                recipient_id,
            )

            if not deleted:
                raise AppException(
                    code=ErrorCode.INTERNAL_SERVER_ERROR,
                    message="Failed to delete notification. Please try again.",
                )
