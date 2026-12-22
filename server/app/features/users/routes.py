from fastapi import APIRouter, Query, Request, Response, status

from ...core.database import db_dependency
from ...core.exceptions.exceptions import AppException, ErrorCode
from ...dependencies.auth import admin_dependency, auth_dependency
from ...schemas.http import APIResponse
from ...utils.cookies import delete_cookie, set_cookie
from .schemas import UserLogin, UserResponse, UserRoleUpdate, UserSignup
from .service import AuthResult, UserService

router = APIRouter()


def _set_auth_cookies(response: Response, result: AuthResult) -> None:
    set_cookie(
        response,
        key="access_token",
        value=result.access_token,
        expires=result.access_expires_at,
    )
    set_cookie(
        response,
        key="refresh_token",
        value=result.refresh_token,
        expires=result.refresh_expires_at,
    )


@router.post(
    "/auth/signup",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_201_CREATED,
)
def signup_user(payload: UserSignup, response: Response, db: db_dependency):
    result = UserService(db).signup(payload)
    _set_auth_cookies(response, result)
    return APIResponse[UserResponse](data=result.user, message="Account created.")


@router.post(
    "/auth/login",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
)
def login_user(payload: UserLogin, response: Response, db: db_dependency):
    result = UserService(db).login(payload)
    _set_auth_cookies(response, result)
    return APIResponse[UserResponse](data=result.user, message="Login successful.")


@router.post("/auth/logout", response_model=APIResponse, status_code=status.HTTP_200_OK)
def logout_user(request: Request, response: Response, db: db_dependency):
    UserService(db).logout(request.cookies.get("refresh_token"))
    delete_cookie(response, "access_token")
    delete_cookie(response, "refresh_token")
    return APIResponse(message="Logged out!")


@router.get(
    "/auth/me", response_model=APIResponse[UserResponse], status_code=status.HTTP_200_OK
)
def get_me(context: auth_dependency):
    return APIResponse(data=context.user)


@router.post(
    "/auth/refresh",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
)
def refresh_tokens(request: Request, response: Response, db: db_dependency):
    refresh_token = request.cookies.get("refresh_token")
    if not refresh_token:
        raise AppException(
            code=ErrorCode.REFRESH_TOKEN_MISSING,
            message="Refresh token is missing.",
        )

    result = UserService(db).refresh(refresh_token)
    _set_auth_cookies(response, result)
    return APIResponse[UserResponse](
        data=result.user,
        message="Tokens refreshed successfully.",
    )


@router.get(
    "/users/search",
    response_model=APIResponse[list[UserResponse]],
    status_code=status.HTTP_200_OK,
)
def search_users(
    db: db_dependency,
    query: str = Query(default="", min_length=0, max_length=60),
):
    return APIResponse(data=UserService(db).search_users(query))


@router.get(
    "/users",
    response_model=APIResponse[list[UserResponse]],
    status_code=status.HTTP_200_OK,
)
def get_users(db: db_dependency):
    return APIResponse(data=UserService(db).get_users())


@router.patch(
    "/users/{user_id}/role",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
)
def update_user_role(
    user_id: str,
    payload: UserRoleUpdate,
    db: db_dependency,
    _: admin_dependency,
):
    user = UserService(db).update_role(user_id, payload)
    return APIResponse(data=user, message="Role is updated successfully.")
