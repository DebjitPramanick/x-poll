from sqlalchemy.orm import Session

from ...core.exceptions.exceptions import AppException, ErrorCode
from ...features.users.enums import UserRole

from .schemas import SeedPollsCreate
from ...features.polls.repository import PollRepository
from ...features.users.repository import UserRepository


class AdminService:
    def __init__(self, db: Session):
        self.user_repository = UserRepository(db)
        self.poll_repository = PollRepository(db)
        self.db = db

    def create_seed_polls(self, payload: SeedPollsCreate):
        with self.db.begin():
            user = self.user_repository.get_by_id(payload.user_id)

            if not user:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND,
                    message="Please select a owner for polls.",
                )

            if user.role not in [UserRole.ADMIN, UserRole.CREATOR]:
                raise AppException(
                    code=ErrorCode.RESOURCE_NOT_FOUND,
                    message="User does not have the permission to create their own polls.",
                )

            if len(payload.seed_polls) == 0:
                raise AppException(
                    code=ErrorCode.OPERATION_NOT_ALLOWED,
                    message="At least one seed poll is required.",
                )

            if len(payload.seed_polls) > 10:
                raise AppException(
                    code=ErrorCode.OPERATION_NOT_ALLOWED,
                    message="Max 10 polls can be seeded at one time for a user.",
                )

            seeded_polls = self.poll_repository.create_in_bulk(
                user.id, payload.seed_polls
            )

            return seeded_polls
