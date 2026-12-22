from fastapi import APIRouter, Depends, status
from ...dependencies.auth import auth_dependency, require_roles
from ...features.users.enums import UserRole
from ...schemas.auth import AuthContext

from .schemas import (
    PollCreate,
    PollResponse,
    PollUpdate,
    PollVoteResponse,
    PollVoteSubmission,
    PollWithOptionsResponse,
)
from ...core.database import db_dependency
from ...schemas.http import APIResponse
from .service import PollService

router = APIRouter()


@router.get(
    "/polls/active",
    response_model=APIResponse[list[PollResponse]],
    status_code=status.HTTP_200_OK,
)
def get_active_polls(
    db: db_dependency,
    _: auth_dependency,
):
    active_polls = PollService(db).get_active_polls()
    return APIResponse(data=active_polls)


@router.get(
    "/polls/my-polls",
    response_model=APIResponse[list[PollResponse]],
    status_code=status.HTTP_200_OK,
)
def get_active_polls(
    db: db_dependency,
    context: auth_dependency,
):
    current_user = context.user
    my_polls = PollService(db).get_polls_by_owner(current_user.id)
    return APIResponse(data=my_polls)


@router.get(
    "/polls/{poll_id}",
    response_model=APIResponse[PollWithOptionsResponse],
    status_code=status.HTTP_200_OK,
)
def get_poll_by_id(
    poll_id: str,
    db: db_dependency,
    context: auth_dependency,
):
    poll_details = PollService(db).get_poll(poll_id)

    return APIResponse(
        data=PollWithOptionsResponse.model_validate(poll_details), message=""
    )


@router.post(
    "/polls",
    response_model=APIResponse[PollResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_poll(
    payload: PollCreate,
    db: db_dependency,
    context: AuthContext = Depends(require_roles(UserRole.ADMIN, UserRole.CREATOR)),
):
    new_poll = PollService(db).create_poll(context.user.id, payload)
    poll_response = PollResponse.model_validate(new_poll)

    return APIResponse[PollResponse](
        data=poll_response,
        message="Poll created successfully.",
    )


@router.post(
    "/polls/submit-vote",
    response_model=APIResponse[PollVoteResponse],
    status_code=status.HTTP_201_CREATED,
)
def submit_vote(
    payload: PollVoteSubmission, db: db_dependency, context: auth_dependency
):
    current_user = context.user
    vote = PollService(db).submit_vote(
        current_user.id, payload.poll_id, payload.option_ids
    )
    return APIResponse[PollVoteResponse](
        data=PollVoteResponse.model_validate(vote),
        message="Vote submitted successfully.",
    )


@router.patch(
    "/polls/{poll_id}",
    response_model=APIResponse[PollResponse],
    status_code=status.HTTP_200_OK,
)
def update_poll(
    poll_id: str,
    payload: PollUpdate,
    db: db_dependency,
    context: AuthContext = Depends(require_roles(UserRole.ADMIN, UserRole.CREATOR)),
):
    return APIResponse(message="")


@router.delete(
    "/polls/{poll_id}",
    response_model=APIResponse[PollResponse],
    status_code=status.HTTP_200_OK,
)
def get_active_polls(
    poll_id: str,
    db: db_dependency,
    context: AuthContext = Depends(require_roles(UserRole.ADMIN, UserRole.CREATOR)),
):
    return APIResponse(message="")
