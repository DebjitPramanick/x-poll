from fastapi import APIRouter, status

from ...core.database import db_dependency
from ...core.pagination import CursorPage, cursor_pagination
from ...dependencies.auth import auth_dependency
from ...schemas.http import APIResponse
from .schemas import MarkAllNotificationsReadResponse, NotificationResponse
from .services import NotificationService

router = APIRouter()


@router.get(
    "/notifications",
    response_model=APIResponse[CursorPage[NotificationResponse]],
    status_code=status.HTTP_200_OK,
)
def get_notifications(
    db: db_dependency,
    context: auth_dependency,
    pagination: cursor_pagination,
):
    notifications = NotificationService(db).get_notifications(
        context.user.id, pagination
    )
    return APIResponse(data=notifications)


@router.get(
    "/notifications/unread-count",
    response_model=APIResponse[int],
    status_code=status.HTTP_200_OK,
)
def get_unread_count(
    db: db_dependency,
    context: auth_dependency,
):
    unread_count = NotificationService(db).get_unread_count(context.user.id)
    return APIResponse(data=unread_count)


@router.patch(
    "/notifications/{notification_id}/read",
    response_model=APIResponse[bool],
    status_code=status.HTTP_200_OK,
)
def mark_notification_as_read(
    notification_id: str,
    db: db_dependency,
    context: auth_dependency,
):
    is_marked_read = NotificationService(db).mark_as_read(
        notification_id, recipient_id=context.user.id
    )
    return APIResponse(data=is_marked_read)


@router.patch(
    "/notifications/read-all",
    response_model=APIResponse[MarkAllNotificationsReadResponse],
    status_code=status.HTTP_200_OK,
)
def mark_all_notifications_as_read(db: db_dependency, context: auth_dependency):
    count = NotificationService(db).mark_all_as_read(context.user.id)
    return APIResponse(
        data=MarkAllNotificationsReadResponse(updated_count=count),
        message="Notifications marked as read.",
    )


@router.delete(
    "/notifications/{notification_id}",
    response_model=APIResponse[bool],
    status_code=status.HTTP_200_OK,
)
def delete_notifications(
    notification_id: str,
    db: db_dependency,
    context: auth_dependency,
):
    is_deleted = NotificationService(db).delete_notification(
        notification_id, recipient_id=context.user.id
    )
    return APIResponse(data=is_deleted)
