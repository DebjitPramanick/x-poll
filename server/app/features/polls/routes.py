from fastapi import APIRouter, Depends, status

from ...core.pagination import (
    cursor_pagination,
    offset_pagination,
    CursorPage,
    OffsetPage,
)
from ...dependencies.auth import auth_dependency, require_roles
from ...features.users.enums import UserRole
from ...schemas.auth import AuthContext

from .schemas import (
    PollVotesStatsResponse,
    PollWithOptionStatsResponse,
    UserPollsStatsResponse,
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
    "/polls/feed",
    response_model=APIResponse[CursorPage[PollWithOptionStatsResponse]],
    response_model_exclude_none=True,
    status_code=status.HTTP_200_OK,
)
def get_polls_feed(
    db: db_dependency,
    context: auth_dependency,
    pagination: cursor_pagination,
):
    active_polls = PollService(db).get_polls_feed(pagination, context.user.id)
    return APIResponse(data=active_polls)


@router.get(
    "/polls/my-polls",
    response_model=APIResponse[OffsetPage[PollResponse]],
    status_code=status.HTTP_200_OK,
)
def get_my_polls(
    db: db_dependency,
    pagination: offset_pagination,
    context: AuthContext = Depends(require_roles(UserRole.ADMIN, UserRole.CREATOR)),
):
    current_user = context.user
    my_polls = PollService(db).get_polls_by_owner(current_user.id, pagination)
    return APIResponse(data=my_polls)


@router.get(
    "/polls/my-polls/stats",
    response_model=APIResponse[UserPollsStatsResponse],
    status_code=status.HTTP_200_OK,
)
def get_my_polls_stats(
    db: db_dependency,
    context: AuthContext = Depends(require_roles(UserRole.ADMIN, UserRole.CREATOR)),
):
    current_user = context.user
    user_polls_stats = PollService(db).get_owner_polls_stats(current_user.id)
    return APIResponse(data=user_polls_stats)


@router.get(
    "/polls/{poll_id}",
    response_model=APIResponse[PollWithOptionsResponse],
    status_code=status.HTTP_200_OK,
)
def get_poll_by_id(
    poll_id: str,
    db: db_dependency,
    _: auth_dependency,
):
    poll_details = PollService(db).get_poll(poll_id)

    return APIResponse(data=PollWithOptionsResponse.model_validate(poll_details))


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


@router.get(
    "/polls/{poll_id}/votes",
    response_model=APIResponse[CursorPage[PollVoteResponse]],
    response_model_exclude_none=True,
    status_code=status.HTTP_200_OK,
)
def get_votes_for_poll(
    poll_id: str, db: db_dependency, _: auth_dependency, pagination: cursor_pagination
):
    votes = PollService(db).get_votes_for_poll(poll_id, pagination)
    return APIResponse(data=votes)


@router.get(
    "/polls/{poll_id}/votes/stats",
    response_model=APIResponse[PollVotesStatsResponse],
    status_code=status.HTTP_200_OK,
)
def get_poll_votes_stats(poll_id: str, db: db_dependency, context: auth_dependency):
    current_user = context.user
    polls_votes_stats = PollService(db).get_votes_stats_for_poll(
        poll_id, current_user.id
    )
    return APIResponse(data=polls_votes_stats)
