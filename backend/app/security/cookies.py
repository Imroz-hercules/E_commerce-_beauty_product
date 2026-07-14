"""Cookie helpers — secure-cookie ready for future auth transport."""

from __future__ import annotations

from typing import Any

from starlette.responses import Response

from app.core.config import settings


def set_auth_cookies(
    response: Response,
    *,
    access_token: str,
    refresh_token: str,
    access_max_age: int | None = None,
    refresh_max_age: int | None = None,
) -> None:
    """
    Attach HttpOnly auth cookies (optional transport; JSON body remains primary).

    Ready for HTTPS: Secure flag when app_env is production.
    """
    secure = settings.is_production
    common: dict[str, Any] = {
        "httponly": True,
        "secure": secure,
        "samesite": "lax",
        "path": "/",
    }
    response.set_cookie(
        "access_token",
        access_token,
        max_age=access_max_age or settings.access_token_expire_minutes * 60,
        **common,
    )
    response.set_cookie(
        "refresh_token",
        refresh_token,
        max_age=refresh_max_age or settings.refresh_token_expire_days * 24 * 60 * 60,
        **common,
    )


def clear_auth_cookies(response: Response) -> None:
    """Clear auth cookies on logout."""
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
