"""FastAPI application factory and ASGI entrypoint."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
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


def _uploads_directory() -> str:
    """Absolute uploads path so StaticFiles works regardless of process CWD."""
    from pathlib import Path

    configured = Path(settings.upload_directory)
    if configured.is_absolute():
        return str(configured)
    backend_root = Path(__file__).resolve().parents[1]
    return str((backend_root / configured).resolve())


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
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID"],
    )

    if settings.is_production:
        application.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=["beautystore.local", "localhost", "127.0.0.1"],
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

    return application


app = create_app()
