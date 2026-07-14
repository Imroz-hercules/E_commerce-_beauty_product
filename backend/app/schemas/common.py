"""Standard API response envelopes (Pydantic v2)."""

from typing import Any

from pydantic import BaseModel, Field


class PaginationMeta(BaseModel):
    """Pagination metadata for list endpoints."""

    page: int = 1
    page_size: int = 20
    total: int = 0
    total_pages: int = 0
    has_next: bool = False
    has_previous: bool = False


def build_pagination(*, page: int, page_size: int, total: int) -> PaginationMeta:
    """Compute pagination meta including has_next / has_previous."""
    if page < 1:
        page = 1
    if page_size < 1:
        page_size = 1
    total_pages = (total + page_size - 1) // page_size if total > 0 else 0
    return PaginationMeta(
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_previous=page > 1 and total > 0,
    )


class APIResponse[T](BaseModel):
    """Successful API response envelope."""

    success: bool = True
    message: str = ""
    data: T | None = None
    pagination: PaginationMeta | None = None
    meta: dict[str, Any] | None = None


class ErrorResponse(BaseModel):
    """Error API response envelope."""

    success: bool = False
    message: str = ""
    errors: list[Any] = Field(default_factory=list)


class HealthResponse(BaseModel):
    """Health check payload."""

    status: str = "healthy"
    database: str | None = None


class VersionResponse(BaseModel):
    """Version / environment payload."""

    app_name: str
    version: str
    environment: str
    api_version: str = "v1"
