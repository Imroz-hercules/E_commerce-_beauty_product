"""Authentication API routes."""

from __future__ import annotations

from fastapi import APIRouter, status

from app.api import success_response
from app.dependencies import CurrentActiveUser, DbSession, RequestContext
from app.schemas.auth import (
    AuthData,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    UserResponse,
)
from app.schemas.common import APIResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/register",
    response_model=APIResponse[AuthData],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new customer account",
)
def register(
    payload: RegisterRequest,
    db: DbSession,
    ctx: RequestContext,
) -> APIResponse[AuthData]:
    tokens = AuthService(db).register(
        payload,
        user_agent=ctx.get("user_agent"),
        ip_address=ctx.get("ip_address"),
    )
    return success_response(tokens.to_auth_data(), message="Registration successful")


@router.post(
    "/login",
    response_model=APIResponse[AuthData],
    summary="Login with email and password",
)
def login(
    payload: LoginRequest,
    db: DbSession,
    ctx: RequestContext,
) -> APIResponse[AuthData]:
    tokens = AuthService(db).login(
        payload,
        user_agent=ctx.get("user_agent"),
        ip_address=ctx.get("ip_address"),
    )
    return success_response(tokens.to_auth_data(), message="Login successful")


@router.post(
    "/refresh",
    response_model=APIResponse[AuthData],
    summary="Rotate refresh token and issue new access token",
)
def refresh(
    payload: RefreshRequest,
    db: DbSession,
    ctx: RequestContext,
) -> APIResponse[AuthData]:
    tokens = AuthService(db).refresh(
        payload.refresh_token,
        user_agent=ctx.get("user_agent"),
        ip_address=ctx.get("ip_address"),
    )
    return success_response(tokens.to_auth_data(), message="Token refreshed successfully")


@router.post(
    "/logout",
    response_model=APIResponse[MessageResponse],
    summary="Invalidate the current refresh token",
)
def logout(payload: LogoutRequest, db: DbSession) -> APIResponse[MessageResponse]:
    AuthService(db).logout(payload.refresh_token)
    return success_response(
        MessageResponse(detail="Logged out successfully"),
        message="Logged out successfully",
    )


@router.post(
    "/logout-all",
    response_model=APIResponse[MessageResponse],
    summary="Invalidate all refresh tokens for the current user",
)
def logout_all(user: CurrentActiveUser, db: DbSession) -> APIResponse[MessageResponse]:
    count = AuthService(db).logout_all(user.id)
    return success_response(
        MessageResponse(detail=f"Logged out from {count} device(s)"),
        message="Logged out from all devices",
    )


@router.post(
    "/forgot-password",
    response_model=APIResponse[ForgotPasswordResponse],
    summary="Request a password reset (email delivery placeholder)",
)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: DbSession,
) -> APIResponse[ForgotPasswordResponse]:
    data = AuthService(db).forgot_password(payload.email)
    return success_response(data, message=data.detail)


@router.post(
    "/reset-password",
    response_model=APIResponse[MessageResponse],
    summary="Reset password using a reset token",
)
def reset_password(
    payload: ResetPasswordRequest, db: DbSession
) -> APIResponse[MessageResponse]:
    AuthService(db).reset_password(payload)
    return success_response(
        MessageResponse(detail="Password has been reset successfully"),
        message="Password has been reset successfully",
    )


@router.post(
    "/change-password",
    response_model=APIResponse[MessageResponse],
    summary="Change password for the authenticated user",
)
def change_password(
    payload: ChangePasswordRequest,
    user: CurrentActiveUser,
    db: DbSession,
) -> APIResponse[MessageResponse]:
    AuthService(db).change_password(user, payload)
    return success_response(
        MessageResponse(detail="Password changed successfully"),
        message="Password changed successfully",
    )


@router.get(
    "/me",
    response_model=APIResponse[UserResponse],
    summary="Current authenticated user with roles and permissions",
)
def me(user: CurrentActiveUser, db: DbSession) -> APIResponse[UserResponse]:
    data = AuthService(db).me(user)
    return success_response(data, message="User fetched successfully")


@router.post(
    "/verify-email",
    response_model=APIResponse[MessageResponse],
    summary="Verify email (placeholder)",
    include_in_schema=True,
)
def verify_email_placeholder() -> APIResponse[MessageResponse]:
    """Email verification delivery will be wired in a later phase."""
    return success_response(
        MessageResponse(
            detail="Email verification is not implemented yet. This endpoint is a placeholder."
        ),
        message="Email verification is not implemented yet",
    )
