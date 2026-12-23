from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from ...core.pagination import CursorPage, PaginationParams, paginate
from ...utils.date import get_now
from .enums import PollPublicationStatusEnum
from .models import Poll, PollOption, Vote, VoteSelection
from .schemas import (
    PollCreate,
    PollResponse,
    PollVoteCreate,
    PollVoteSelectionCreate,
    PollVotesStatsResponse,
    PollWithOptionStatsResponse,
    UserPollsStatsResponse,
)


class PollRepository:
    """Database access for poll records."""

    def __init__(self, db: Session):
        self.db = db

    def get_polls_feed(self, params: PaginationParams, user_id: str):
        now = get_now()
        statement = (
            select(Poll)
            .options(joinedload(Poll.owner))
            .where(
                Poll.publication_status == PollPublicationStatusEnum.PUBLISHED,
                Poll.start_date <= now,
                Poll.end_date >= now,
            )
        )
        page = paginate(
            self.db,
            statement,
            params,
            sort_column=Poll.created_at,
            tie_breaker=Poll.id,
        )

        if not page.items:
            return page

        poll_ids = [poll.id for poll in page.items]
        vote_totals = (
            select(
                Vote.poll_id.label("poll_id"),
                func.count(Vote.id).label("total_votes"),
            )
            .where(Vote.poll_id.in_(poll_ids))
            .group_by(Vote.poll_id)
            .subquery()
        )
        option_rows = self.db.execute(
            select(
                PollOption.poll_id,
                PollOption.id,
                PollOption.text,
                PollOption.position,
                func.count(VoteSelection.id).label("votes"),
                func.coalesce(vote_totals.c.total_votes, 0).label("total_votes"),
            )
            .select_from(PollOption)
            .outerjoin(VoteSelection, VoteSelection.option_id == PollOption.id)
            .outerjoin(vote_totals, vote_totals.c.poll_id == PollOption.poll_id)
            .where(PollOption.poll_id.in_(poll_ids))
            .group_by(
                PollOption.poll_id,
                PollOption.id,
                PollOption.text,
                PollOption.position,
                vote_totals.c.total_votes,
            )
            .order_by(PollOption.poll_id, PollOption.position, PollOption.id)
        ).all()

        user_votes = self.db.scalars(
            select(Vote)
            .options(joinedload(Vote.selections).joinedload(VoteSelection.option))
            .where(Vote.poll_id.in_(poll_ids), Vote.voter_id == user_id)
        ).unique().all()
        user_votes_by_poll = {vote.poll_id: vote for vote in user_votes}

        options_by_poll: dict[str, list[dict[str, object]]] = {
            poll_id: [] for poll_id in poll_ids
        }
        totals_by_poll: dict[str, int] = {poll_id: 0 for poll_id in poll_ids}
        for row in option_rows:
            totals_by_poll[row.poll_id] = row.total_votes
            options_by_poll[row.poll_id].append(
                {
                    "id": row.id,
                    "text": row.text,
                    "position": row.position,
                    "votes": row.votes,
                    "percentage": (
                        round(row.votes / row.total_votes * 100, 2)
                        if row.total_votes
                        else 0.0
                    ),
                }
            )

        items = [
            PollWithOptionStatsResponse(
                **PollResponse.model_validate(poll).model_dump(),
                options=options_by_poll[poll.id],
                total_votes=totals_by_poll[poll.id],
                user_vote=user_votes_by_poll.get(poll.id),
            )
            for poll in page.items
        ]

        return CursorPage[PollWithOptionStatsResponse](
            items=items,
            limit=page.limit,
            next_cursor=page.next_cursor,
            has_next=page.has_next,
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

    def get_votes_stats_for_poll(self, poll: Poll, user_id: str):

        totals = self.db.execute(
            select(
                func.count(func.distinct(Vote.id)),
                func.count(VoteSelection.id),
            )
            .select_from(Vote)
            .outerjoin(VoteSelection, VoteSelection.vote_id == Vote.id)
            .where(Vote.poll_id == poll.id)
        ).one()

        total_votes, total_selections = totals

        option_rows = self.db.execute(
            select(
                PollOption.id,
                PollOption.text,
                PollOption.position,
                func.count(VoteSelection.id).label("votes"),
            )
            .select_from(PollOption)
            .outerjoin(VoteSelection, VoteSelection.option_id == PollOption.id)
            .outerjoin(Vote, Vote.id == VoteSelection.vote_id)
            .where(PollOption.poll_id == poll.id)
            .group_by(PollOption.id, PollOption.text, PollOption.position)
            .order_by(PollOption.position, PollOption.id)
        ).all()

        options = [
            {
                "id": row.id,
                "text": row.text,
                "position": row.position,
                "votes": row.votes,
                "percentage": (
                    round(row.votes / total_votes * 100) if total_votes else 0.0
                ),
            }
            for row in option_rows
        ]
        highest_vote_count = max((option["votes"] for option in options), default=0)
        leading_options = [
            {
                "option_id": option["id"],
                "text": option["text"],
                "votes": option["votes"],
            }
            for option in options
            if highest_vote_count > 0 and option["votes"] == highest_vote_count
        ]

        user_vote = self.db.scalar(
            select(Vote).where(Vote.poll_id == poll.id, Vote.voter_id == user_id)
        )

        return PollVotesStatsResponse(
            poll_id=poll.id,
            poll_type=poll.type,
            total_votes=total_votes,
            total_selections=total_selections,
            leading_options=leading_options,
            options=options,
            user_vote=user_vote,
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
