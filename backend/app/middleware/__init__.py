"""Middleware: request ID, logging, security headers, auth context."""

from __future__ import annotations

import time
import uuid
from collections.abc import Callable

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from starlette.types import ASGIApp

from app.core.logging import get_logger

logger = get_logger("beautystore.request")


class AuthenticationMiddleware(BaseHTTPMiddleware):
    """
    Attach lightweight auth request context from the Authorization header.

    Does not enforce auth — route dependencies still require tokens where needed.
    Secure-cookie / HTTPS-ready: reads Bearer first; cookie support can be added later.
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        request.state.auth = {
            "scheme": None,
            "has_bearer": False,
            "user_id": None,
        }
        authorization = request.headers.get("authorization")
        if authorization and authorization.lower().startswith("bearer "):
            token = authorization[7:].strip()
            request.state.auth["scheme"] = "bearer"
            request.state.auth["has_bearer"] = bool(token)
            if token:
                try:
                    from app.security.jwt import decode_token

                    payload = decode_token(token, expected_type="access")
                    request.state.auth["user_id"] = payload.get("sub")
                except Exception:  # noqa: BLE001 — middleware must not block invalid tokens
                    request.state.auth["user_id"] = None

        # Cookie-ready hook (not required for Phase 10 JSON body refresh flow)
        if request.cookies.get("access_token") and not request.state.auth["has_bearer"]:
            request.state.auth["scheme"] = "cookie"

        response = await call_next(request)
        return response


class RequestIDMiddleware(BaseHTTPMiddleware):
    """Attach a unique request ID to every request/response."""

    HEADER_NAME = "X-Request-ID"

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        request_id = request.headers.get(self.HEADER_NAME) or str(uuid.uuid4())
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers[self.HEADER_NAME] = request_id
        return response


class RequestLoggerMiddleware(BaseHTTPMiddleware):
    """Log incoming requests and response status/duration."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start = time.perf_counter()
        request_id = getattr(request.state, "request_id", "-")
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start) * 1000
        logger.info(
            "%s %s -> %s (%.1fms)",
            request.method,
            request.url.path,
            response.status_code,
            duration_ms,
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
            },
        )
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add baseline security headers (CSRF/rate-limit ready later)."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("X-XSS-Protection", "0")
        response.headers.setdefault(
            "Permissions-Policy",
            "camera=(), microphone=(), geolocation=()",
        )
        return response


def register_custom_middleware(app: ASGIApp) -> None:
    """
    Placeholder helper.

    Starlette middleware is registered in reverse order in main.py.
    This module documents custom middleware classes for import.
    """
    _ = app


__all__ = [
    "AuthenticationMiddleware",
    "RequestIDMiddleware",
    "RequestLoggerMiddleware",
    "SecurityHeadersMiddleware",
    "register_custom_middleware",
]
