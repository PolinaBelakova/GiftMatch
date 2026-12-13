from fastapi import APIRouter, HTTPException,  Response, status,  Depends
from .schemas import RegisterRequest, LoginRequest, AuthResponse, UserResponse

from . import usecase

router = APIRouter()

@router.post(
    "/api/auth/register",
    status_code=status.HTTP_201_CREATED
)

async def register(data: RegisterRequest):
    try:
        await usecase.register(
            data.name,
            data.email,
            data.password
        )
    except usecase.UserAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User already exists"
        )
    return Response(status_code=status.HTTP_201_CREATED)

@router.post(
    "/api/auth/login",
    status_code=status.HTTP_200_OK,
    response_model=AuthResponse
)
async def login(data: LoginRequest):
    @router.post(
    "/api/auth/login",
    status_code=status.HTTP_200_OK,
    response_model=AuthResponse
)
async def login(data: LoginRequest):
   try:
        token = await usecase.login(
            data.email,
            data.password
        )
    except usecase.InvalidCredentialsError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    return AuthResponse(access_token=token)
    
@router.get(
    "/api/users/me",
    response_model=UserResponse
)
async def get_profile(
    user_id = Depends(get_current_user_id)
):
      try:
        user = await usecase.get_profile(user_id)
    except usecase.UserNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return UserResponse(
        id=user["id"],
        name=user["name"],
        email=user["email"]
    )
