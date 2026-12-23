from fastapi import APIRouter, status

from ...features.users.schemas import UserResponse, UserSignup
from ...core.pagination.dependencies import offset_pagination
from ...core.pagination.schemas import OffsetPage

from ...features.admin.schemas import SeedPollsCreate
from ...features.admin.service import AdminService
from ...schemas.http import APIResponse

from ...core.database import db_dependency
from ...dependencies.auth import admin_dependency

router = APIRouter()


@router.post(
    "/admin/seed/polls", response_model=APIResponse, status_code=status.HTTP_201_CREATED
)
def seed_polls_for_user(
    payload: SeedPollsCreate, db: db_dependency, _: admin_dependency
):
    admin_service = AdminService(db)
    _ = admin_service.create_seed_polls(payload)
    return APIResponse(message="Created seed polls successfully.")


@router.get(
    "/admin/users",
    response_model=APIResponse[OffsetPage[UserResponse]],
    status_code=status.HTTP_200_OK,
)
def get_all_users(
    db: db_dependency, pagination: offset_pagination, _: admin_dependency
):
    admin_service = AdminService(db)
    users = admin_service.get_all_users(pagination)
    return APIResponse(data=users)


@router.post(
    "/admin/users",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_user(payload: UserSignup, db: db_dependency, _: admin_dependency):
    user = AdminService(db).create_user(payload)
    return APIResponse(data=user, message="User created successfully.")
