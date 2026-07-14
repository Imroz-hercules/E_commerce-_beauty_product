"""Authentication business logic."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import (
    ConflictException,
    ForbiddenException,
    UnauthorizedException,
    ValidationException,
)
from app.models.auth.user import User
from app.models.enums import UserStatus
from app.repositories.role_repository import RoleRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserResponse,
)
from app.security.jwt import create_password_reset_token, decode_token
from app.services.base import BaseService
from app.services.password_service import PasswordService
from app.services.token_service import TokenService
from app.services.user_service import UserService, split_name, user_to_response

MAX_FAILED_ATTEMPTS = 5
LOCK_MINUTES = 15


class AuthService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.users = UserRepository(db)
        self.roles = RoleRepository(db)
        self.passwords = PasswordService()
        self.tokens = TokenService(db)
        self.user_service = UserService(db)

    def register(
        self,
        payload: RegisterRequest,
        *,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> TokenResponse:
        email = payload.email.lower()
        if self.users.email_exists(email):
            raise ConflictException("An account with this email already exists")

        self.passwords.validate(payload.password)
        role = self.roles.get_by_slug("customer")
        if role is None:
            raise ValidationException(
                "Customer role is not seeded. Run scripts/seed_rbac.py first."
            )

        first_name, last_name = split_name(payload.name)
        user = User(
            email=email,
            password_hash=self.passwords.hash_unchecked(payload.password),
            first_name=first_name,
            last_name=last_name,
            phone=payload.phone,
            status=UserStatus.ACTIVE,
            role_id=role.id,
            email_verified=False,
        )
        self.users.add(user)
        self.db.commit()

        # Reload with role/permissions
        user = self.users.get_with_role(user.id)
        assert user is not None
        return self._token_response(user, user_agent=user_agent, ip_address=ip_address)

    def login(
        self,
        payload: LoginRequest,
        *,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> TokenResponse:
        email = payload.email.lower()
        user = self.users.get_by_email(email)
        if user is None:
            raise UnauthorizedException("Invalid email or password")

        if user.locked_until:
            locked_until = user.locked_until
            if locked_until.tzinfo is None:
                locked_until = locked_until.replace(tzinfo=UTC)
            if locked_until > datetime.now(UTC):
                raise ForbiddenException("Account temporarily locked. Try again later.")

        if not self.passwords.verify(payload.password, user.password_hash):
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
                user.locked_until = datetime.now(UTC) + timedelta(minutes=LOCK_MINUTES)
                user.failed_login_attempts = 0
            self.db.commit()
            raise UnauthorizedException("Invalid email or password")

        if not user.is_active or user.status == UserStatus.SUSPENDED:
            raise ForbiddenException("User account is inactive")

        user.failed_login_attempts = 0
        user.locked_until = None
        user.last_login_at = datetime.now(UTC)
        self.db.commit()

        user = self.users.get_with_role(user.id)
        assert user is not None
        return self._token_response(user, user_agent=user_agent, ip_address=ip_address)

    def refresh(
        self,
        refresh_token: str,
        *,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> TokenResponse:
        user, access, new_refresh, expires_in = self.tokens.rotate_refresh_token(
            refresh_token,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        return TokenResponse(
            access_token=access,
            refresh_token=new_refresh,
            expires_in=expires_in,
            user=user_to_response(user),
        )

    def logout(self, refresh_token: str) -> None:
        self.tokens.revoke_refresh_token(refresh_token)

    def logout_all(self, user_id) -> int:
        return self.tokens.revoke_all(user_id)

    def me(self, user: User) -> UserResponse:
        fresh = self.users.get_with_role(user.id)
        assert fresh is not None
        return user_to_response(fresh)

    def change_password(self, user: User, payload: ChangePasswordRequest) -> None:
        if not self.passwords.verify(payload.current_password, user.password_hash):
            raise UnauthorizedException("Current password is incorrect")
        self.passwords.validate(payload.new_password)
        user.password_hash = self.passwords.hash_unchecked(payload.new_password)
        self.db.commit()
        self.tokens.revoke_all(user.id)

    def forgot_password(self, email: str) -> ForgotPasswordResponse:
        """
        Password reset placeholder.

        Always returns success to avoid email enumeration.
        In non-production, includes reset_token for testing.
        """
        user = self.users.get_by_email(email.lower())
        reset_token: str | None = None
        if user is not None:
            reset_token = create_password_reset_token(str(user.id))

        detail = "If an account exists for that email, a reset link has been sent."
        if settings.app_env != "production" and reset_token:
            return ForgotPasswordResponse(detail=detail, reset_token=reset_token)
        return ForgotPasswordResponse(detail=detail, reset_token=None)

    def reset_password(self, payload: ResetPasswordRequest) -> None:
        token_data = decode_token(payload.token, expected_type="password_reset")
        self.passwords.validate(payload.password)
        user = self.users.get_with_role(uuid.UUID(token_data["sub"]))
        if user is None:
            raise UnauthorizedException("Invalid reset token")
        user.password_hash = self.passwords.hash_unchecked(payload.password)
        user.failed_login_attempts = 0
        user.locked_until = None
        self.db.commit()
        self.tokens.revoke_all(user.id)

    def _token_response(
        self,
        user: User,
        *,
        user_agent: str | None,
        ip_address: str | None,
    ) -> TokenResponse:
        access, refresh, expires_in = self.tokens.issue_token_pair(
            user, user_agent=user_agent, ip_address=ip_address
        )
        return TokenResponse(
            access_token=access,
            refresh_token=refresh,
            expires_in=expires_in,
            user=user_to_response(user),
        )
