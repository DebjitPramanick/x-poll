from datetime import datetime
from typing import Literal
from uuid import UUID
from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    SecretStr,
    StrictStr,
)

from ...features.polls.schemas import PollResponse
from .enums import UserRole


class UserValidation(BaseModel):
    pass


class UserBase(UserValidation):
    name: StrictStr = Field(min_length=3, max_length=50)
    email: EmailStr = Field(min_length=10, max_length=60)


class UserResponse(UserBase):
    id: StrictStr
    role: UserRole
    avatar_url: HttpUrl
    polls: list[PollResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserSignup(UserBase):
    password: SecretStr = Field(min_length=8, max_length=20)


class UserLogin(UserValidation):
    email: StrictStr = Field(min_length=10, max_length=110)
    password: SecretStr = Field(min_length=8, max_length=20)


class UserRoleUpdate(UserValidation):
    role: UserRole


class AccessTokenPayload(UserValidation):
    sub: StrictStr
    sid: StrictStr
    role: UserRole
    iat: datetime
    exp: datetime
    iss: Literal["x-poll-api"]
    aud: Literal["x-poll-client"]
    type: Literal["access"]

    model_config = ConfigDict(from_attributes=True)


class UserSessionPayload(BaseModel):
    user_id: UUID
    refresh_token_hash: SecretStr
    expires_at: datetime
    revoked_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserSessionResponse(UserSessionPayload):
    id: UUID

    model_config = ConfigDict(from_attributes=True)


class CookieSchema(UserValidation):
    key: str
    value: str
    max_age: int
    expires: datetime
    path: str = "/"
    httponly: bool = True
    secure: bool = True
    samesite: Literal["lax", "strict", "none"] = "lax"
