"""JWT token utilities with typed claims and JTI support."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta
from typing import Any, Literal

import jwt
from jwt.exceptions import InvalidTokenError

from app.core.config import settings
from app.exceptions.base import UnauthorizedException

TokenType = Literal["access", "refresh", "password_reset"]


def _encode(payload: dict[str, Any]) -> str:
    return jwt.encode(payload, settings.secret_key, algorithm=settings.algorithm)


def create_access_token(
    subject: str,
    *,
    claims: dict[str, Any] | None = None,
    expires_minutes: int | None = None,
) -> str:
    """Create a short-lived JWT access token."""
    expire_delta = timedelta(
        minutes=expires_minutes or settings.access_token_expire_minutes
    )
    payload: dict[str, Any] = {
        "sub": subject,
        "type": "access",
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(UTC),
        "exp": datetime.now(UTC) + expire_delta,
    }
    if claims:
        payload.update(claims)
    return _encode(payload)


def create_refresh_token(
    subject: str,
    *,
    jti: str | None = None,
    claims: dict[str, Any] | None = None,
    expires_days: int | None = None,
) -> tuple[str, str, datetime]:
    """
    Create a long-lived JWT refresh token.

    Returns (token, jti, expires_at).
    """
    token_jti = jti or str(uuid.uuid4())
    expires_at = datetime.now(UTC) + timedelta(
        days=expires_days or settings.refresh_token_expire_days
    )
    payload: dict[str, Any] = {
        "sub": subject,
        "type": "refresh",
        "jti": token_jti,
        "iat": datetime.now(UTC),
        "exp": expires_at,
    }
    if claims:
        payload.update(claims)
    return _encode(payload), token_jti, expires_at


def create_password_reset_token(subject: str, *, expires_minutes: int = 60) -> str:
    """Create a one-time password-reset JWT (email delivery placeholder)."""
    payload: dict[str, Any] = {
        "sub": subject,
        "type": "password_reset",
        "jti": str(uuid.uuid4()),
        "iat": datetime.now(UTC),
        "exp": datetime.now(UTC) + timedelta(minutes=expires_minutes),
    }
    return _encode(payload)


def decode_token(token: str, *, expected_type: TokenType | None = None) -> dict[str, Any]:
    """Decode and validate a JWT; optionally enforce token type."""
    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[settings.algorithm],
        )
    except InvalidTokenError as exc:
        raise UnauthorizedException("Invalid or expired token") from exc

    if expected_type and payload.get("type") != expected_type:
        raise UnauthorizedException(f"Invalid token type; expected {expected_type}")
    if not payload.get("sub"):
        raise UnauthorizedException("Invalid token subject")
    return payload
