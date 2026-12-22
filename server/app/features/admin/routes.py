from fastapi import APIRouter, status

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
