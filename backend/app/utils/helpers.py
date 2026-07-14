"""Shared utility helpers."""

from __future__ import annotations

import re
import unicodedata
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path


def utc_now() -> datetime:
    """Return timezone-aware UTC now."""
    return datetime.now(UTC)


def format_datetime(value: datetime, fmt: str = "%Y-%m-%d %H:%M:%S") -> str:
    """Format a datetime for logs/API meta."""
    return value.strftime(fmt)


def format_currency(amount: float | Decimal, currency: str = "USD") -> str:
    """Format a monetary amount (display helper)."""
    value = Decimal(str(amount))
    return f"{currency} {value.quantize(Decimal('0.01'))}"


def slugify(value: str) -> str:
    """Generate a URL-safe slug from a string."""
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^\w\s-]", "", value.lower())
    return re.sub(r"[-\s]+", "-", value).strip("-")


def ensure_directory(path: str | Path) -> Path:
    """Create a directory if missing and return Path."""
    directory = Path(path)
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def apply_soft_delete(entity: object) -> None:
    """Mark an entity as soft-deleted (UTC deleted_at, inactive)."""
    entity.is_deleted = True  # type: ignore[attr-defined]
    entity.is_active = False  # type: ignore[attr-defined]
    entity.deleted_at = utc_now()  # type: ignore[attr-defined]
