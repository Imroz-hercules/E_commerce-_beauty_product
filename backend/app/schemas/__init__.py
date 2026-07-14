"""Shared schemas package."""

from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    RoleBrief,
    TokenResponse,
    UserResponse,
)
from app.schemas.common import (
    APIResponse,
    ErrorResponse,
    HealthResponse,
    PaginationMeta,
    VersionResponse,
)

__all__ = [
    "APIResponse",
    "ChangePasswordRequest",
    "ErrorResponse",
    "ForgotPasswordRequest",
    "ForgotPasswordResponse",
    "HealthResponse",
    "LoginRequest",
    "LogoutRequest",
    "MessageResponse",
    "PaginationMeta",
    "RefreshRequest",
    "RegisterRequest",
    "ResetPasswordRequest",
    "RoleBrief",
    "TokenResponse",
    "UserResponse",
    "VersionResponse",
]
