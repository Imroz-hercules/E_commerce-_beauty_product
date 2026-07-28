"""FastAPI application factory and ASGI entrypoint."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1.router import api_router
from app.api.v1.system import router as system_router
from app.core.config import settings
from app.core.logging import configure_logging, get_logger
from app.exceptions import register_exception_handlers
from app.middleware import (
    AuthenticationMiddleware,
    RequestIDMiddleware,
    RequestLoggerMiddleware,
    SecurityHeadersMiddleware,
)
from app.utils import ensure_directory

logger = get_logger(__name__)

_API_PREFIXES = (
    "api",
    "uploads",
    "health",
    "version",
    "docs",
    "redoc",
    "openapi.json",
)


def _backend_root() -> Path:
    return Path(__file__).resolve().parents[1]


def _uploads_directory() -> str:
    """Absolute uploads path so StaticFiles works regardless of process CWD."""
    configured = Path(settings.upload_directory)
    if configured.is_absolute():
        return str(configured)
    return str((_backend_root() / configured).resolve())


def _frontend_directory() -> Path | None:
    """Return frontend build dir if index.html exists, else None."""
    configured = Path(settings.frontend_directory)
    frontend = configured if configured.is_absolute() else (_backend_root() / configured)
    index = frontend / "index.html"
    if frontend.is_dir() and index.is_file():
        return frontend.resolve()
    return None


def _mount_frontend(application: FastAPI) -> None:
    """Serve the Vite production build (SPA) from the same origin as the API."""
    frontend = _frontend_directory()
    if frontend is None:
        logger.info(
            "No frontend build at %s — API-only mode",
            settings.frontend_directory,
        )
        return

    assets = frontend / "assets"
    if assets.is_dir():
        application.mount(
            "/assets",
            StaticFiles(directory=str(assets)),
            name="frontend-assets",
        )

    @application.get("/")
    async def spa_root() -> FileResponse:
        return FileResponse(frontend / "index.html")

    @application.get("/{full_path:path}")
    async def spa_fallback(full_path: str) -> FileResponse:
        first = full_path.split("/", 1)[0]
        if first in _API_PREFIXES or full_path in _API_PREFIXES:
            raise HTTPException(status_code=404, detail="Not Found")
        candidate = (frontend / full_path).resolve()
        try:
            candidate.relative_to(frontend)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail="Not Found") from exc
        if candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(frontend / "index.html")

    logger.info("Serving frontend from %s", frontend)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Application startup / shutdown hooks."""
    configure_logging()
    ensure_directory(_uploads_directory())
    logger.info(
        "Starting %s v%s (%s)",
        settings.app_name,
        settings.app_version,
        settings.app_env,
    )
    yield
    logger.info("Shutting down %s", settings.app_name)


def create_app() -> FastAPI:
    """Build and configure the FastAPI application."""
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        docs_url=settings.docs_url,
        redoc_url=settings.redoc_url,
        openapi_url=settings.openapi_url,
        lifespan=lifespan,
    )

    # Middleware order: last added = outermost
    application.add_middleware(GZipMiddleware, minimum_size=1000)
    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(RequestLoggerMiddleware)
    application.add_middleware(AuthenticationMiddleware)
    application.add_middleware(RequestIDMiddleware)
    # In development, also allow any localhost / 127.0.0.1 port (Vite often
    # hops off 5173 when that port is already taken).
    cors_kwargs: dict = {
        "allow_origins": settings.cors_origin_list,
        "allow_credentials": True,
        "allow_methods": ["*"],
        "allow_headers": ["*"],
        "expose_headers": ["X-Request-ID"],
    }
    if not settings.is_production:
        cors_kwargs["allow_origin_regex"] = r"https?://(localhost|127\.0\.0\.1)(:\d+)?"
    application.add_middleware(CORSMiddleware, **cors_kwargs)

    # Production host check (skip when ALLOWED_HOSTS=* — default for Render).
    if settings.is_production and settings.allowed_host_list:
        application.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=settings.allowed_host_list,
        )

    register_exception_handlers(application)
    uploads_dir = _uploads_directory()
    ensure_directory(uploads_dir)
    application.mount(
        "/uploads",
        StaticFiles(directory=uploads_dir),
        name="uploads",
    )
    application.include_router(api_router, prefix=settings.api_v1_prefix)
    # Spec also lists GET /health and GET /version at root for probes.
    application.include_router(system_router)

    # SPA last so it does not shadow API routes
    _mount_frontend(application)

    return application


app = create_app()
