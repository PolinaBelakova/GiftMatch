import jwt
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError
from .config import JWT_SECRET_KEY, JWT_ALGORITHM


security = HTTPBearer()
optional_security = HTTPBearer(auto_error=False)

def decode_access_token(token: str):
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["sub", "exp"]}
        )
        return int(payload["sub"])
    except (InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials
    user_id = decode_access_token(token)
    return user_id

def optional_user_id(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(optional_security)
):
    if credentials is None:
        if "Authorization" in request.headers:
            raise HTTPException(
                status_code=401,
                detail="Invalid authorization header",
                headers={"WWW-Authenticate": "Bearer"}
            )

        return None

    token = credentials.credentials
    user_id = decode_access_token(token)

    return user_id