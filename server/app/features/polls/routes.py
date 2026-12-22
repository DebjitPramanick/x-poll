from fastapi import APIRouter, Depends, status
from sqlalchemy import select

from ...core.exceptions.exceptions import AppException, ErrorCode

from ...utils.date import get_now

from .models import Poll, PollOption

from ...dependencies.auth import auth_dependency, require_roles
from ...features.users.enums import UserRole
from ...schemas.auth import AuthContext

from .schemas import PollCreate, PollResponse, PollUpdate, PollWithOptionsResponse
from ...core.database import db_dependency
from ...schemas.http import APIResponse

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
    now = get_now()
    active_polls = db.scalars(
        select(Poll).where(Poll.start_date <= now, Poll.end_date >= now)
    ).all()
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
    my_polls = db.scalars(select(Poll).where(Poll.owner_id == current_user.id)).all()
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
    poll_details = db.scalars(select(Poll).where(Poll.id == poll_id)).first()
    if not poll_details:
        raise AppException(code=ErrorCode.RESOURCE_NOT_FOUND, message="Poll not found.")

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
    with db.begin():
        poll_data = payload.model_dump(exclude={"options"})
        new_poll = Poll(owner_id=context.user.id, **poll_data)
        db.add(new_poll)
        db.flush()

        poll_options = [
            PollOption(poll_id=new_poll.id, **option.model_dump())
            for option in payload.options
        ]
        db.add_all(poll_options)
        db.flush()

        poll_response = PollResponse.model_validate(new_poll)

    return APIResponse[PollResponse](
        data=poll_response,
        message="Poll created successfully.",
    )


@router.post(
    "/polls/submit-vote",
    response_model=APIResponse[PollResponse],
    status_code=status.HTTP_201_CREATED,
)
def submit_vote(payload: PollCreate, db: db_dependency, context: auth_dependency):
    current_user = context.user
    return APIResponse[PollResponse](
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
