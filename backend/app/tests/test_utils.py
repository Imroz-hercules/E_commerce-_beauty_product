"""Utility unit tests."""

from app.security.password import hash_password, verify_password
from app.utils import format_currency, slugify


def test_slugify() -> None:
    assert slugify("Rose Silk Serum!") == "rose-silk-serum"


def test_format_currency() -> None:
    assert format_currency(12.5) == "USD 12.50"


def test_argon2_hash_verify() -> None:
    hashed = hash_password("Secret123!")
    assert hashed != "Secret123!"
    assert verify_password("Secret123!", hashed) is True
    assert verify_password("wrong", hashed) is False
