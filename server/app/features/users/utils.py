from datetime import datetime, timedelta
import hashlib
from random import choice
import secrets
from urllib.parse import quote
from uuid import UUID
from jose import jwt

from ...utils.date import get_now
from ...config import app_config
from .schemas import AccessTokenPayload
from .constants import avatar_config
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hash.verify(plain_password, hashed_password)


def generate_access_token(
    user_id: UUID,
    session_id: UUID,
    role: str,
) -> tuple[str, datetime]:
    now = get_now()

    expires_at = now + timedelta(minutes=app_config.access_token_expire_minutes)

    payload = AccessTokenPayload(
        sub=str(user_id),
        sid=str(session_id),
        role=role,
        iat=now,
        exp=expires_at,
        iss="x-poll-api",
        aud="x-poll-client",
        type="access",
    )

    token = jwt.encode(
        payload.model_dump(),
        key=app_config.jwt_secret_key,
        algorithm=app_config.jwt_algorithm,
    )

    return token, expires_at


def generate_refresh_token() -> tuple[str, datetime]:
    token = secrets.token_urlsafe(64)

    now = get_now()

    expires_at = now + timedelta(days=app_config.refresh_token_expire_days)

    return token, expires_at


def decode_access_token(token: str) -> AccessTokenPayload:
    claims = jwt.decode(
        token=token,
        key=app_config.jwt_secret_key,
        algorithms=[app_config.jwt_algorithm],
        audience="x-poll-client",
        issuer="x-poll-api",
    )
    return AccessTokenPayload.model_validate(claims)


def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def get_avatar_url(unique_str: str) -> str:
    seed = quote(unique_str.replace(" ", ""))
    background = choice(avatar_config["bg"])
    eyes = choice(avatar_config["eyes"])
    mouth = choice(avatar_config["mouth"])
    texture = choice(avatar_config["texture"])

    return (
        "https://api.dicebear.com/11.x/bottts-neutral/svg"
        f"?seed={seed}&backgroundColor={background}"
        f"&textureVariant={texture}&mouthVariant={mouth}&eyesVariant={eyes}"
    )
