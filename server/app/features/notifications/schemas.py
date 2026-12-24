from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, StrictStr

from ...features.users.schemas import UserResponse
from .enums import NotificationTypeEnum


class NotificationBase(BaseModel):
    recipient_id: StrictStr
    actor_id: StrictStr | None = None
    type: NotificationTypeEnum
    content: StrictStr
    metadata: dict | None = None


class NotificationCreate(NotificationBase):
    pass


class NotificationResponse(NotificationBase):
    id: str
    actor: UserResponse | None = None
    created_at: datetime
    read_at: datetime | None = None

    metadata: dict | None = Field(default=None, validation_alias="metadata_")

    model_config = ConfigDict(from_attributes=True)


class MarkAllNotificationsReadResponse(BaseModel):
    updated_count: int
