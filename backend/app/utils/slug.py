"""Slug generation service."""

from __future__ import annotations

from collections.abc import Callable

from app.utils.helpers import slugify


class SlugService:
    """Generate unique URL-safe slugs (no DB access — caller supplies exists check)."""

    @staticmethod
    def generate(
        value: str,
        *,
        exists: Callable[[str], bool] | None = None,
        max_length: int = 150,
    ) -> str:
        """
        Build a slug from ``value``.

        If ``exists`` returns True for a candidate, append ``-2``, ``-3``, …
        until unique.
        """
        base = slugify(value) or "item"
        base = base[:max_length].rstrip("-")
        if not base:
            base = "item"

        if exists is None or not exists(base):
            return base

        suffix = 2
        while True:
            candidate = f"{base}-{suffix}"
            if len(candidate) > max_length:
                trimmed = base[: max_length - len(f"-{suffix}")].rstrip("-")
                candidate = f"{trimmed}-{suffix}"
            if not exists(candidate):
                return candidate
            suffix += 1
