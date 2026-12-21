from pydantic import BaseModel
from ..features.users.schemas import UserResponse, UserSessionResponse


class AuthContext(BaseModel):
    user: UserResponse
    session: UserSessionResponse
    access_token: str
