from fastapi import APIRouter, Request, Response, status
from sqlalchemy import select

from ...core.exceptions.exceptions import AppException, ErrorCode
from ...utils.cookies import delete_cookie, set_cookie
from ...utils.date import get_now
from ...dependencies.auth import admin_dependency, auth_dependency
from .utils import (
    generate_access_token,
    generate_refresh_token,
    get_avatar_url,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from .models import User, UserSession
from .schemas import UserLogin, UserResponse, UserRoleUpdate, UserSignup
from ...schemas.http import APIResponse
from ...core.database import db_dependency

router = APIRouter()


@router.post(
    "/auth/signup",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_201_CREATED,
)
def signup_user(payload: UserSignup, response: Response, db: db_dependency):

    password = payload.password.get_secret_value()

    with db.begin():
        existing_user = db.scalar(select(User).where(User.email == payload.email))

        if existing_user:
            raise AppException(
                code=ErrorCode.INVALID_CREDENTIALS,
                message="An account with this email already exists.",
            )

        # Use creation
        new_user = User(
            name=payload.name,
            email=payload.email,
            password=hash_password(password),
            avatar_url=get_avatar_url(payload.name),
        )

        db.add(new_user)
        db.flush()

        # User session creation
        refresh_token, refresh_expires_at = generate_refresh_token()

        new_user_session = UserSession(
            user_id=new_user.id,
            refresh_token_hash=hash_refresh_token(refresh_token),
            expires_at=refresh_expires_at,
            revoked_at=None,
            created_at=get_now(),
        )

        db.add(new_user_session)
        db.flush()

        access_token, access_expires_at = generate_access_token(
            user_id=new_user.id,
            session_id=str(new_user_session.id),
            role=new_user.role,
        )

    db.refresh(new_user)
    db.refresh(new_user_session)

    set_cookie(
        response,
        key="access_token",
        value=access_token,
        expires=access_expires_at,
    )

    set_cookie(
        response,
        key="refresh_token",
        value=refresh_token,
        expires=refresh_expires_at,
    )

    return APIResponse[UserResponse](data=new_user, message="Account created.")


@router.post(
    "/auth/login",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
)
def login_user(payload: UserLogin, response: Response, db: db_dependency):
    with db.begin():
        user = db.scalar(select(User).where(User.email == payload.email))

        if not user or not verify_password(
            payload.password.get_secret_value(), user.password
        ):
            raise AppException(
                code=ErrorCode.INVALID_CREDENTIALS,
                message="Invalid email or password",
            )

        refresh_token, refresh_expires_at = generate_refresh_token()

        new_user_session = UserSession(
            user_id=user.id,
            refresh_token_hash=hash_refresh_token(refresh_token),
            expires_at=refresh_expires_at,
            revoked_at=None,
            created_at=get_now(),
        )

        db.add(new_user_session)
        db.flush()

        access_token, access_expires_at = generate_access_token(
            user_id=user.id,
            session_id=str(new_user_session.id),
            role=user.role,
        )

    db.refresh(new_user_session)

    set_cookie(
        response,
        key="access_token",
        value=access_token,
        expires=access_expires_at,
    )

    set_cookie(
        response,
        key="refresh_token",
        value=refresh_token,
        expires=refresh_expires_at,
    )

    return APIResponse[UserResponse](data=user, message="Login successful.")


@router.post("/auth/logout", response_model=APIResponse, status_code=status.HTTP_200_OK)
def logout_user(request: Request, response: Response, db: db_dependency):

    refresh_token = request.cookies.get("refresh_token")

    if refresh_token:
        token_hash = hash_refresh_token(refresh_token)

        session = db.scalar(
            select(UserSession).where(
                UserSession.refresh_token_hash == token_hash,
                UserSession.revoked_at.is_(None),
            )
        )

        if session:
            session.revoked_at = get_now()
            db.commit()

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
def refresh_tokens(
    request: Request,
    response: Response,
    db: db_dependency,
):
    refresh_token = request.cookies.get("refresh_token")

    if not refresh_token:
        raise AppException(
            code=ErrorCode.REFRESH_TOKEN_MISSING,
            message="Refresh token is missing.",
        )

    token_hash = hash_refresh_token(refresh_token)

    with db.begin():
        # Find the session matching the presented refresh token.
        user_session = db.scalar(
            select(UserSession).where(UserSession.refresh_token_hash == token_hash)
        )

        if not user_session:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND,
                message="User session not found.",
            )

        now = get_now()

        if user_session.revoked_at is not None:
            raise AppException(
                code=ErrorCode.SESSION_EXPIRED,
                message="Session has been revoked.",
            )

        if user_session.expires_at <= now:
            raise AppException(
                code=ErrorCode.SESSION_EXPIRED,
                message="Session has expired.",
            )

        user = db.get(User, user_session.user_id)

        if not user:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND,
                message="User not found.",
            )

        # Generate replacement tokens.
        new_refresh_token, refresh_expires_at = generate_refresh_token()

        access_token, access_expires_at = generate_access_token(
            user_id=user.id,
            session_id=str(user_session.id),
            role=user.role,
        )

        # Rotate the refresh token.
        user_session.refresh_token_hash = hash_refresh_token(new_refresh_token)
        user_session.expires_at = refresh_expires_at

        db.flush()

    set_cookie(
        response,
        key="access_token",
        value=access_token,
        expires=access_expires_at,
    )

    set_cookie(
        response,
        key="refresh_token",
        value=new_refresh_token,
        expires=refresh_expires_at,
    )

    return APIResponse[UserResponse](
        data=user,
        message="Tokens refreshed successfully.",
    )


@router.get(
    "/users",
    response_model=APIResponse[list[UserResponse]],
    status_code=status.HTTP_200_OK,
)
def get_users(db: db_dependency):
    statement = select(User)
    users = db.scalars(statement).all()
    return APIResponse(data=users)


# ADMIN Routes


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

    with db.begin():
        user = db.scalars(select(User).where(User.id == user_id)).first()
        if not user:
            raise AppException(
                code=ErrorCode.RESOURCE_NOT_FOUND, message="User is not found."
            )

        if user.role == payload.role:
            raise AppException(
                code=ErrorCode.OPERATION_NOT_ALLOWED,
                message=f"User role is already {payload.role.value}.",
            )

        user.role = payload.role
        db.flush()
        db.refresh(user)

    return APIResponse(data=user, message="Role is updated successfully.")
