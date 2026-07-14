"""Token issuance and refresh-token persistence."""

from __future__ import annotations

import hashlib
import uuid
from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import UnauthorizedException
from app.models.auth.user import User
from app.models.system.refresh_token import RefreshToken
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.security.jwt import create_access_token, create_refresh_token, decode_token
from app.services.base import BaseService


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class TokenService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.tokens = RefreshTokenRepository(db)

    def issue_token_pair(
        self,
        user: User,
        *,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> tuple[str, str, int]:
        """Return (access_token, refresh_token, expires_in_seconds)."""
        role_slug = user.role.slug if user.role else None
        permissions = (
            [p.key for p in user.role.permissions] if user.role else []
        )
        access = create_access_token(
            str(user.id),
            claims={
                "email": user.email,
                "role": role_slug,
                "permissions": permissions,
            },
        )
        refresh, jti, expires_at = create_refresh_token(str(user.id))
        record = RefreshToken(
            user_id=user.id,
            jti=jti,
            token_hash=_hash_token(refresh),
            expires_at=expires_at,
            user_agent=user_agent,
            ip_address=ip_address,
        )
        self.tokens.add(record)
        self.db.commit()
        return access, refresh, settings.access_token_expire_minutes * 60

    def rotate_refresh_token(
        self,
        refresh_token: str,
        *,
        user_agent: str | None = None,
        ip_address: str | None = None,
    ) -> tuple[User, str, str, int]:
        """Validate refresh token, revoke it, issue a new pair."""
        from app.repositories.user_repository import UserRepository

        payload = decode_token(refresh_token, expected_type="refresh")
        jti = payload.get("jti")
        if not jti:
            raise UnauthorizedException("Invalid refresh token")

        stored = self.tokens.get_by_jti(jti)
        if stored is None or stored.revoked:
            raise UnauthorizedException("Refresh token revoked or unknown")
        expires_at = stored.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=UTC)
        if expires_at < datetime.now(UTC):
            raise UnauthorizedException("Refresh token expired")
        if stored.token_hash != _hash_token(refresh_token):
            raise UnauthorizedException("Refresh token mismatch")

        user_repo = UserRepository(self.db)
        user = user_repo.get_with_role(uuid.UUID(payload["sub"]))
        if user is None or not user.is_active:
            raise UnauthorizedException("User not found or inactive")

        self.tokens.revoke(stored)
        access, new_refresh, expires_in = self.issue_token_pair(
            user, user_agent=user_agent, ip_address=ip_address
        )
        return user, access, new_refresh, expires_in

    def revoke_refresh_token(self, refresh_token: str) -> None:
        payload = decode_token(refresh_token, expected_type="refresh")
        jti = payload.get("jti")
        if not jti:
            return
        stored = self.tokens.get_by_jti(jti)
        if stored and not stored.revoked:
            self.tokens.revoke(stored)
            self.db.commit()

    def revoke_all(self, user_id: uuid.UUID) -> int:
        count = self.tokens.revoke_all_for_user(user_id)
        self.db.commit()
        return count
