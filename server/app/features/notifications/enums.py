from enum import StrEnum


class NotificationTypeEnum(StrEnum):
    POLL_CREATED = "poll_created"
    VOTE_RECEIVED = "vote_received"
