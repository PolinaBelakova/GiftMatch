from fastapi import APIRouter, HTTPException,  Response, status,  Depends
from .schemas import RegisterRequest, LoginRequest, AuthResponse, UserResponse,UpdateProfileRequest
from ..auth import get_current_user_id
from . import usecase

router = APIRouter(tags=["Users"])

@router.post(
    "/auth/register",
    status_code=status.HTTP_201_CREATED
)
async def register(data: RegisterRequest):
    try:
        await usecase.register(
            data.name,
            data.email,
            data.password
        )
    except usecase.UserAlreadyExistsError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error)
        )
    return Response(status_code=status.HTTP_201_CREATED)

@router.post(
    "/auth/login",
    status_code=status.HTTP_200_OK,
    response_model=AuthResponse
)
async def login(data: LoginRequest):
    try:
        token = await usecase.login(
            data.email,
            data.password
        )
    except usecase.InvalidCredentialsError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error)
        )
    return AuthResponse(access_token=token)
    
@router.get(
    "/users/me",
    response_model=UserResponse
)
async def get_profile(
    user_id:int = Depends(get_current_user_id)
):
    try:
        user = await usecase.get_profile(user_id)
    except usecase.UserNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error),
            headers={"WWW-Authenticate": "Bearer"}
        )

    return user

@router.patch("/users/me", response_model=UserResponse)
async def update_profile(
    data: UpdateProfileRequest,
    user_id: int = Depends(get_current_user_id)
):
    try:
        user = await usecase.update_profile(user_id, data.name)

    except usecase.UserNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error),
            headers={"WWW-Authenticate": "Bearer"}
        )

    return user