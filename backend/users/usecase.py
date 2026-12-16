from datetime import datetime, timedelta, timezone

import jwt
from asyncpg import UniqueViolationError
from pwdlib import PasswordHash
from starlette.concurrency import run_in_threadpool

from ..config import (
    JWT_SECRET_KEY,
    JWT_ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from .storage import (
    get_user_by_email,
    create_user,
    get_user_by_id,
    update_user_name
)

password_hasher = PasswordHash.recommended()

class UserAlreadyExistsError(Exception):
    pass 
class InvalidCredentialsError(Exception):
    pass
class UserNotFoundError(Exception):
    pass

async def register(name: str, email: str, password: str):
    user = await get_user_by_email(email)

    if user is not None:
        raise UserAlreadyExistsError("User already exists")

    hashed_password = await run_in_threadpool(
        password_hasher.hash,
        password
    )

    try:
        await create_user(name, email, hashed_password)
    except UniqueViolationError:
        raise UserAlreadyExistsError("User already exists")

def create_access_token(user_id) -> str:
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expire
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

async def login(email: str, password: str):
    user = await get_user_by_email(email)

    if user is None:
        raise InvalidCredentialsError("Invalid email or password")

    is_valid = await run_in_threadpool(
    password_hasher.verify,
    password,
    user["password_hash"]
    )

    if not is_valid:
        raise InvalidCredentialsError("Invalid email or password")

    return create_access_token(user["id"])

async def get_profile(user_id: int):
    user = await get_user_by_id(user_id)

    if user is None:
        raise UserNotFoundError("User not found")

    return dict(user)

async def update_profile(user_id: int, name: str):
    user = await update_user_name(user_id, name)
    if user is None:
        raise UserNotFoundError("User not found")
    return dict(user)