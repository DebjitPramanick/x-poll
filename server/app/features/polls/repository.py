from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ...core.pagination import PaginationParams, paginate
from ...utils.date import get_now
from .enums import PollPublicationStatusEnum
from .models import Poll, PollOption, Vote, VoteSelection
from .schemas import (
    PollCreate,
    PollVoteCreate,
    PollVoteSelectionCreate,
    UserPollsStatsResponse,
)


class PollRepository:
    """Database access for poll records."""

    def __init__(self, db: Session):
        self.db = db

    def get_active(self, params: PaginationParams):
        now = get_now()
        statement = select(Poll).where(
            Poll.publication_status == PollPublicationStatusEnum.PUBLISHED,
            Poll.start_date <= now,
            Poll.end_date >= now,
        )
        return paginate(
            self.db,
            statement,
            params,
            sort_column=Poll.created_at,
            tie_breaker=Poll.id,
        )

    def get_by_owner(self, owner_id: str, params: PaginationParams):
        statement = select(Poll).where(Poll.owner_id == owner_id)

        return paginate(
            self.db,
            statement,
            params,
            sort_column=Poll.created_at,
            tie_breaker=Poll.id,
        )

    def get_owner_polls_stats(self, owner_id: str):
        now = get_now()

        statement = select(
            func.count(Poll.id).label("total"),
            func.count(Poll.id)
            .filter(
                Poll.start_date <= now,
                Poll.end_date > now,
                Poll.publication_status == PollPublicationStatusEnum.PUBLISHED,
            )
            .label("total_active"),
            func.count(Poll.id)
            .filter(
                Poll.start_date > now,
                Poll.publication_status == PollPublicationStatusEnum.PUBLISHED,
            )
            .label("total_upcoming"),
            func.count(Poll.id)
            .filter(
                Poll.end_date <= now,
                Poll.publication_status == PollPublicationStatusEnum.PUBLISHED,
            )
            .label("total_ended"),
        ).where(
            Poll.owner_id == owner_id,
        )

        result = self.db.execute(statement).one()

        return UserPollsStatsResponse(
            total=result.total,
            total_active=result.total_active,
            total_upcoming=result.total_upcoming,
            total_ended=result.total_ended,
        )

    def get_by_id(self, poll_id: str) -> Poll | None:
        return self.db.scalar(select(Poll).where(Poll.id == poll_id))

    def create(self, owner_id: str, payload: PollCreate) -> Poll:
        poll_data = payload.model_dump(exclude={"options"})
        poll = Poll(owner_id=owner_id, **poll_data)
        self.db.add(poll)
        self.db.flush()

        options = [
            PollOption(poll_id=poll.id, **option.model_dump())
            for option in payload.options
        ]
        self.db.add_all(options)
        self.db.flush()
        return poll

    def create_in_bulk(self, owner_id: str, payload: list[PollCreate]) -> list[Poll]:
        polls_data = [
            poll_payload.model_dump(exclude={"options"}) for poll_payload in payload
        ]
        polls = [Poll(owner_id=owner_id, **poll_data) for poll_data in polls_data]
        self.db.add_all(polls)
        self.db.flush()

        options = [
            PollOption(poll_id=poll.id, **option.model_dump())
            for poll, poll_payload in zip(polls, payload, strict=True)
            for option in poll_payload.options
        ]
        self.db.add_all(options)
        self.db.flush()

        return polls

    def create_vote(self, payload: PollVoteCreate) -> Vote:
        vote_data = payload.model_dump()
        vote = Vote(**vote_data)
        self.db.add(vote)
        self.db.flush()
        return vote

    def get_vote_by_voter(self, poll_id: str, voter_id: str) -> Vote | None:
        return self.db.scalar(
            select(Vote).where(Vote.poll_id == poll_id, Vote.voter_id == voter_id)
        )

    def get_votes_for_poll(self, poll_id: str, params: PaginationParams):
        statement = select(Vote).where(Vote.poll_id == poll_id)
        return paginate(
            self.db,
            statement,
            params,
            sort_column=Vote.created_at,
            tie_breaker=Vote.id,
        )

    def create_selections(
        self, payload: list[PollVoteSelectionCreate]
    ) -> list[VoteSelection]:
        selections = [
            VoteSelection(**selection_data.model_dump()) for selection_data in payload
        ]
        self.db.add_all(selections)
        self.db.flush()
        return selections

    def replace_selections(
        self, vote: Vote, payload: list[PollVoteSelectionCreate]
    ) -> list[VoteSelection]:
        vote.selections.clear()
        self.db.flush()
        selections = [VoteSelection(**item.model_dump()) for item in payload]
        self.db.add_all(selections)
        self.db.flush()
        return selections
