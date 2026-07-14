"""API response helpers."""

from typing import Any

from app.schemas.common import APIResponse, PaginationMeta


def success_response[T](
    data: T | None = None,
    *,
    message: str = "",
    pagination: PaginationMeta | None = None,
    meta: dict[str, Any] | None = None,
) -> APIResponse[T]:
    """Build a standard success envelope."""
    return APIResponse(
        success=True,
        message=message,
        data=data,
        pagination=pagination,
        meta=meta,
    )
