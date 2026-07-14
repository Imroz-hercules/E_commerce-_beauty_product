"""Structured application logging."""

from __future__ import annotations

import logging
import sys
from typing import Any

from app.core.config import settings


class StructuredFormatter(logging.Formatter):
    """Lightweight structured log formatter with request context support."""

    def format(self, record: logging.LogRecord) -> str:
        request_id = getattr(record, "request_id", "-")
        extra_bits: list[str] = []
        for key in ("user_id", "path", "method", "status_code"):
            value: Any = getattr(record, key, None)
            if value is not None:
                extra_bits.append(f"{key}={value}")
        extras = f" {' '.join(extra_bits)}" if extra_bits else ""
        base = super().format(record)
        return f"{base} request_id={request_id}{extras}"


def configure_logging() -> None:
    """Configure root and app loggers once at startup."""
    level = getattr(logging, settings.log_level, logging.INFO)
    root = logging.getLogger()
    if root.handlers:
        root.setLevel(level)
        return

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        StructuredFormatter(
            fmt="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
    )
    root.setLevel(level)
    root.addHandler(handler)

    # Quiet noisy third-party loggers in production
    logging.getLogger("uvicorn.access").setLevel(logging.INFO)
    logging.getLogger("sqlalchemy.engine").setLevel(
        logging.WARNING if settings.is_production else logging.INFO
    )


def get_logger(name: str = "beautystore") -> logging.Logger:
    """Return a named application logger."""
    return logging.getLogger(name)
