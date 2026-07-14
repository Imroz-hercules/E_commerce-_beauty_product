"""Password domain service."""

from app.security.password import hash_password, validate_password_strength, verify_password


class PasswordService:
    """Thin wrapper around Argon2 helpers for DI clarity."""

    @staticmethod
    def hash(password: str) -> str:
        validate_password_strength(password)
        return hash_password(password)

    @staticmethod
    def hash_unchecked(password: str) -> str:
        """Hash without policy check (internal / migration use)."""
        return hash_password(password)

    @staticmethod
    def verify(plain: str, hashed: str) -> bool:
        return verify_password(plain, hashed)

    @staticmethod
    def validate(password: str) -> None:
        validate_password_strength(password)
