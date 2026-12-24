from datetime import datetime
from typing import Any
from uuid import uuid4

from sqlalchemy import (
    JSON,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ...features.users.models import User

from ...models.base import Base
from .enums import PollChoiceEnum, PollPublicationStatusEnum, PollVisibilityEnum


def _new_id() -> str:
    return str(uuid4())


class Poll(Base):
    __tablename__ = "polls"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_id)
    title: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    owner_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    type: Mapped[PollChoiceEnum] = mapped_column(
        SQLEnum(
            PollChoiceEnum,
            name="poll_choice",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
    )
    visibility: Mapped[PollVisibilityEnum] = mapped_column(
        SQLEnum(
            PollVisibilityEnum,
            name="poll_visibility",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=PollVisibilityEnum.PUBLIC,
    )
    publication_status: Mapped[PollPublicationStatusEnum] = mapped_column(
        SQLEnum(
            PollPublicationStatusEnum,
            name="poll_publication_status",
            values_callable=lambda enum: [item.value for item in enum],
        ),
        nullable=False,
        default=PollPublicationStatusEnum.DRAFT,
    )
    start_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False
    )
    end_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    settings: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    owner: Mapped[User] = relationship(
        back_populates="polls",
    )
    options: Mapped[list["PollOption"]] = relationship(
        back_populates="poll",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="PollOption.position",
    )
    votes: Mapped[list["Vote"]] = relationship(
        back_populates="poll", cascade="all, delete-orphan", passive_deletes=True
    )


class PollOption(Base):
    __tablename__ = "poll_options"
    __table_args__ = (
        UniqueConstraint("poll_id", "position", name="uq_poll_options_poll_position"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_id)
    poll_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("polls.id", ondelete="CASCADE"), nullable=False
    )
    text: Mapped[str] = mapped_column(String(500), nullable=False)
    position: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    poll: Mapped[Poll] = relationship(back_populates="options")
    vote_selections: Mapped[list["VoteSelection"]] = relationship(
        back_populates="option", cascade="all, delete-orphan", passive_deletes=True
    )


class Vote(Base):
    __tablename__ = "votes"
    __table_args__ = (
        UniqueConstraint("poll_id", "voter_id", name="uq_votes_poll_voter_id"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_id)
    poll_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("polls.id", ondelete="CASCADE"), nullable=False
    )
    voter_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    poll: Mapped[Poll] = relationship(back_populates="votes")
    selections: Mapped[list["VoteSelection"]] = relationship(
        back_populates="vote", cascade="all, delete-orphan", passive_deletes=True
    )


class VoteSelection(Base):
    __tablename__ = "vote_selections"
    __table_args__ = (
        UniqueConstraint("vote_id", "option_id", name="uq_vote_selections_vote_option"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=_new_id)
    vote_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("votes.id", ondelete="CASCADE"), nullable=False
    )
    option_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("poll_options.id", ondelete="CASCADE"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )

    vote: Mapped[Vote] = relationship(back_populates="selections")
    option: Mapped[PollOption] = relationship(back_populates="vote_selections")
