from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, SecretStr, StrictStr

from .user_enums import UserRole

class UserValidation(BaseModel):
    pass

class UserBase(UserValidation):
    name: StrictStr = Field(min_length=3, max_length=50)
    email: StrictStr = Field(min_length=10, max_length=60)
    password: StrictStr = Field(min_length=10, max_length=110)

class UserResponse(UserBase):
    id: str
    role: UserRole
    avatar_url: HttpUrl
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class UserSignup(UserBase):
    password: SecretStr = Field(min_length=8, max_length=20)

class UserLogin(UserValidation):
    email: StrictStr = Field(min_length=10, max_length=110)
    password: SecretStr = Field(min_length=8, max_length=20)