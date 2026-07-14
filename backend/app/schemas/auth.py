"""Authentication request/response schemas."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str | None = Field(default=None, max_length=30)

    @field_validator("name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        return value.strip()


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    password: str = Field(min_length=8, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class RoleBrief(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    role_type: str

    model_config = {"from_attributes": True}


class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    first_name: str
    last_name: str
    phone: str | None = None
    avatar_url: str | None = None
    status: str
    email_verified: bool
    role: RoleBrief | None = None
    roles: list[str] = Field(default_factory=list)
    permissions: list[str] = Field(default_factory=list)
    last_login_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class AuthData(BaseModel):
    """Auth success payload inside APIResponse.data."""

    user: UserResponse
    tokens: TokenPair


class TokenResponse(BaseModel):
    """Legacy flat token shape (kept for internal service use)."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse

    def to_auth_data(self) -> AuthData:
        return AuthData(
            user=self.user,
            tokens=TokenPair(
                access_token=self.access_token,
                refresh_token=self.refresh_token,
                token_type=self.token_type,
                expires_in=self.expires_in,
            ),
        )


class MessageResponse(BaseModel):
    detail: str


class ForgotPasswordResponse(BaseModel):
    detail: str
    reset_token: str | None = None  # returned only in non-production for testing
