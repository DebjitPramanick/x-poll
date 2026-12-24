from sqlalchemy.orm import Session

from ...core.exceptions.exceptions import AppException, ErrorCode
from ...core.pagination import PaginationParams
from .enums import NotificationTypeEnum
from .repositories import NotificationRepository
from .schemas import NotificationCreate


class NotificationService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = NotificationRepository(db)

    def create_notification(self, payload: NotificationCreate):
        # This method joins the caller's transaction so domain events are
        # committed or rolled back with the poll or vote that caused them.
        return self.repository.create(payload)

    def notify_poll_published(self, owner_id: str, poll_id: str, poll_title: str):
        return self.create_notification(
            NotificationCreate(
                recipient_id=owner_id,
                actor_id=owner_id,
                type=NotificationTypeEnum.POLL_CREATED,
                content=f'Your poll "{poll_title}" is now published.',
                metadata={"poll_id": poll_id},
            )
        )

    def notify_vote_received(
        self,
        owner_id: str,
        voter_id: str,
        voter_name: str,
        poll_id: str,
        poll_title: str,
    ):
        if owner_id == voter_id:
            return None
        return self.create_notification(
            NotificationCreate(
                recipient_id=owner_id,
                actor_id=voter_id,
                type=NotificationTypeEnum.VOTE_RECEIVED,
                content=f'{voter_name} voted in your poll "{poll_title}".',
                metadata={"poll_id": poll_id},
            )
        )

    def get_notifications(self, recipient_id: str, params: PaginationParams):
        return self.repository.get_all(recipient_id, params)

    def get_unread_count(self, recipient_id: str) -> int:
        return self.repository.get_unread_count(recipient_id)

    def mark_as_read(self, notification_id: str, recipient_id: str) -> bool:
        with self.db.begin():
            updated = self.repository.mark_as_read(notification_id, recipient_id)
            if not updated:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND,
                    message="Unread notification not found.",
                )
            return updated

    def mark_all_as_read(self, recipient_id: str) -> int:
        with self.db.begin():
            return self.repository.mark_all_as_read(recipient_id)

    def delete_notification(self, notification_id: str, recipient_id: str) -> bool:
        with self.db.begin():
            deleted = self.repository.delete(notification_id, recipient_id)
            if not deleted:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND,
                    message="Notification not found.",
                )
            return deleted
