"""Refresh token repository."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.system.refresh_token import RefreshToken
from app.repositories.base import BaseRepository


class RefreshTokenRepository(BaseRepository[RefreshToken]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, RefreshToken)

    def get_by_jti(self, jti: str) -> RefreshToken | None:
        statement = select(RefreshToken).where(
            RefreshToken.jti == jti,
            RefreshToken.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def revoke(self, token: RefreshToken) -> RefreshToken:
        token.revoked = True
        token.revoked_at = datetime.now(UTC)
        self.db.flush()
        return token

    def revoke_all_for_user(self, user_id: uuid.UUID) -> int:
        result = self.db.execute(
            update(RefreshToken)
            .where(
                RefreshToken.user_id == user_id,
                RefreshToken.revoked.is_(False),
                RefreshToken.is_deleted.is_(False),
            )
            .values(revoked=True, revoked_at=datetime.now(UTC))
        )
        self.db.flush()
        return result.rowcount or 0
