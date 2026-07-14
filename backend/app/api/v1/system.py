"""System endpoints: health and version."""

from fastapi import APIRouter

from app.api import success_response
from app.core.config import settings
from app.db.database import check_database_connection
from app.schemas.common import APIResponse, HealthResponse, VersionResponse

router = APIRouter(tags=["System"])


@router.get(
    "/health",
    response_model=APIResponse[HealthResponse],
    summary="Health check",
)
def health_check() -> APIResponse[HealthResponse]:
    """
    Application health probe.

    Includes database connectivity when available; always returns HTTP 200
    with status details so orchestrators can inspect payload.
    """
    db_ok = check_database_connection()
    payload = HealthResponse(
        status="healthy" if db_ok else "degraded",
        database="up" if db_ok else "down",
    )
    message = "OK" if db_ok else "Application running; database unreachable"
    return success_response(payload, message=message)


@router.get(
    "/version",
    response_model=APIResponse[VersionResponse],
    summary="Application version",
)
def version() -> APIResponse[VersionResponse]:
    """Return application version and environment."""
    payload = VersionResponse(
        app_name=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        api_version="v1",
    )
    return success_response(payload)
