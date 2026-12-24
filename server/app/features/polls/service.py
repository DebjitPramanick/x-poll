from sqlalchemy.orm import Session

from ...core.pagination import PaginationParams
from ...features.users.repository import UserRepository
from ...features.notifications.services import NotificationService

from ...core.exceptions.exceptions import AppException, ErrorCode
from ...utils.date import get_now
from .enums import PollChoiceEnum, PollPublicationStatusEnum
from .models import Poll, Vote
from .repository import PollRepository
from .schemas import (
    PollCreate,
    PollSettingsBase,
    PollVoteCreate,
    PollVoteSelectionCreate,
)


class PollService:
    """Poll use cases, including transaction and domain-level behavior."""

    def __init__(self, db: Session):
        self.repository = PollRepository(db)
        self.user_repository = UserRepository(db)
        self.db = db

    def get_polls_feed(self, params: PaginationParams, user_id: str):
        return self.repository.get_polls_feed(params, user_id)

    def get_polls_by_owner(self, owner_id: str, params: PaginationParams):
        return self.repository.get_by_owner(owner_id, params)

    def get_owner_polls_stats(self, owner_id: str):
        return self.repository.get_owner_polls_stats(owner_id)

    def get_votes_stats_for_poll(self, poll_id: str, user_id: str):
        poll = self.repository.get_by_id(poll_id)

        if not poll:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND, message="Poll not found."
            )

        return self.repository.get_votes_stats_for_poll(poll, user_id)

    def get_poll(self, poll_id: str) -> Poll:
        poll = self.repository.get_by_id(poll_id)
        if poll is None:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND, message="Poll not found."
            )
        return poll

    def create_poll(self, owner_id: str, payload: PollCreate) -> Poll:
        with self.db.begin():
            poll = self.repository.create(owner_id, payload)
            if poll.publication_status == PollPublicationStatusEnum.PUBLISHED:
                NotificationService(self.db).notify_poll_published(
                    owner_id=poll.owner_id,
                    poll_id=poll.id,
                    poll_title=poll.title,
                )
            # Validate while the write transaction is active and relationships
            # are still available from the session.
            return poll

    def submit_vote(self, voter_id: str, poll_id: str, option_ids: list[str]) -> Vote:
        with self.db.begin():
            voter = self.user_repository.get_by_id(voter_id)

            if not voter:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND, message="Voter not found."
                )

            poll = self.repository.get_by_id(poll_id)

            if not poll:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND, message="Poll not found."
                )

            now = get_now()
            if (
                poll.publication_status != PollPublicationStatusEnum.PUBLISHED
                or poll.start_date > now
                or poll.end_date < now
            ):
                raise AppException(
                    code=ErrorCode.OPERATION_NOT_ALLOWED,
                    message="Voting is only available while a poll is published and active.",
                )

            poll_settings = PollSettingsBase.model_validate(poll.settings)
            poll_options = poll.options
            option_by_id = {option.id: option for option in poll_options}
            if len(set(option_ids)) != len(option_ids) or any(
                option_id not in option_by_id for option_id in option_ids
            ):
                raise AppException(
                    code=ErrorCode.VALIDATION_ERROR,
                    message="Each selected option must belong to this poll and appear once.",
                )

            if poll.type == PollChoiceEnum.SINGLE_CHOICE and len(option_ids) != 1:
                raise AppException(
                    code=ErrorCode.VALIDATION_ERROR,
                    message="A single-choice poll requires exactly one option.",
                )

            max_selections = (
                1
                if poll.type == PollChoiceEnum.SINGLE_CHOICE
                else poll_settings.max_selections
            )
            if len(option_ids) > (max_selections or 1):
                raise AppException(
                    code=ErrorCode.VALIDATION_ERROR,
                    message="Too many options selected for this poll.",
                )

            existing_vote = self.repository.get_vote_by_voter(poll_id, voter_id)
            if existing_vote and not poll_settings.allow_vote_change:
                raise AppException(
                    code=ErrorCode.BUSINESS_RULE_VIOLATION,
                    message="Voter cannot submit vote again for the poll.",
                )

            if existing_vote:
                vote = existing_vote
            else:
                vote = self.repository.create_vote(
                    PollVoteCreate(
                        poll_id=poll_id,
                        voter_id=voter_id,
                    )
                )
            selections = [
                PollVoteSelectionCreate(vote_id=vote.id, option_id=option_id)
                for option_id in option_ids
            ]
            if existing_vote:
                self.repository.replace_selections(vote, selections)
            else:
                self.repository.create_selections(selections)

            NotificationService(self.db).notify_vote_received(
                owner_id=poll.owner_id,
                voter_id=voter_id,
                voter_name=voter.name,
                poll_id=poll.id,
                poll_title=poll.title,
            )

            return vote

    def get_votes_for_poll(self, poll_id: str, params: PaginationParams):
        poll = self.repository.get_by_id(poll_id)
        if poll is None:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND, message="Poll not found."
            )

        votes = self.repository.get_votes_for_poll(poll_id, params)
        return votes
