"""Password hashing and strength validation."""

from __future__ import annotations

import re

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.exceptions.base import ValidationException

_hasher = PasswordHasher()

_PASSWORD_PATTERN = re.compile(
    r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$"
)


def hash_password(password: str) -> str:
    """Hash a plaintext password with Argon2."""
    return _hasher.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against an Argon2 hash."""
    try:
        return _hasher.verify(hashed_password, plain_password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def validate_password_strength(password: str) -> None:
    """
    Enforce password policy.

    Min 8 chars, uppercase, lowercase, number, special character.
    """
    if not _PASSWORD_PATTERN.match(password):
        raise ValidationException(
            "Password must be at least 8 characters and include uppercase, "
            "lowercase, number, and special character",
            errors=[
                {
                    "field": "password",
                    "msg": "Weak password",
                }
            ],
        )
