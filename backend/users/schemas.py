from typing import Literal
from pydantic import BaseModel, EmailStr, Field

class RegisterRequest(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    password: str = Field(min_length=8)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)

class AuthResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"

class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

class UpdateProfileRequest(BaseModel):
    name: str = Field(min_length=1)