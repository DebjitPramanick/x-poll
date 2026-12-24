from datetime import datetime
from pydantic import BaseModel, StrictStr

from .enums import NotificationTypeEnum


class NotificationBase(BaseModel):
    recipient_id: StrictStr
    actor_id: StrictStr | None = None
    type: NotificationTypeEnum
    content: StrictStr
    metadata: dict | None = None
    created_at: datetime
    read_at: datetime
