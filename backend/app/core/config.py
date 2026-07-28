"""Application configuration via Pydantic Settings."""

from __future__ import annotations

import os
from decimal import Decimal
from functools import lru_cache
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Load and validate environment configuration."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Application
    app_name: str = "BeautyStore API"
    app_version: str = "0.1.0"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    debug: bool = False

    # Frontend / CORS (dev also allows any localhost port via allow_origin_regex)
    frontend_url: str = "http://localhost:5173"
    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:5176,http://127.0.0.1:5176"
    )
    # Comma-separated hostnames for TrustedHostMiddleware in production.
    # Use * to allow any host (typical on Render). ".onrender.com" allows all Render URLs.
    allowed_hosts: str = "*"

    # Database
    database_url: str = "postgresql+psycopg://postgres:postgres@127.0.0.1:5435/beauty_shop"

    # JWT (prepared for Phase 9+ auth)
    secret_key: str = "change-me-to-a-long-random-secret-key"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # Storage
    upload_directory: str = "uploads"
    # Built Vite UI (optional). Relative paths are resolved from backend root.
    frontend_directory: str = "frontend_dist"

    # Logging
    log_level: str = "INFO"

    # API docs
    api_v1_prefix: str = "/api/v1"
    docs_url: str = "/api/docs"
    redoc_url: str = "/api/redoc"
    openapi_url: str = "/api/openapi.json"

    # Storefront commerce (Phase 12)
    max_cart_item_quantity: int = 10
    free_shipping_threshold: Decimal = Decimal("999")
    standard_shipping_amount: Decimal = Decimal("49")
    default_currency: str = "INR"

    # Payments (Phase 14 — Razorpay). Secrets default empty so app boots without them.
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""
    razorpay_webhook_secret: str = ""
    payment_provider: str = "razorpay"
    payment_mode: Literal["test", "live"] = "test"
    payment_currency: str = "INR"

    # Future-ready flags (not enforced yet)
    rate_limiting_enabled: bool = False
    csrf_protection_enabled: bool = False
    account_lock_enabled: bool = False

    def require_razorpay_keys(self) -> tuple[str, str]:
        """Raise if Razorpay API keys are missing (call from payment endpoints)."""
        if not self.razorpay_key_id or not self.razorpay_key_secret:
            from app.exceptions.base import BusinessException

            raise BusinessException(
                "Razorpay is not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET)"
            )
        return self.razorpay_key_id, self.razorpay_key_secret

    def require_razorpay_webhook_secret(self) -> str:
        if not self.razorpay_webhook_secret:
            from app.exceptions.base import BusinessException

            raise BusinessException(
                "Razorpay webhook secret is not configured (RAZORPAY_WEBHOOK_SECRET)"
            )
        return self.razorpay_webhook_secret

    @field_validator("log_level")
    @classmethod
    def normalize_log_level(cls, value: str) -> str:
        return value.upper()

    @model_validator(mode="after")
    def apply_render_external_url(self) -> Settings:
        """On Render, auto-wire FRONTEND_URL / CORS from RENDER_EXTERNAL_URL."""
        render_url = (os.getenv("RENDER_EXTERNAL_URL") or "").rstrip("/")
        if not render_url:
            return self
        origins = self.cors_origin_list
        if render_url not in origins:
            self.cors_origins = (
                f"{self.cors_origins},{render_url}" if self.cors_origins.strip() else render_url
            )
        if "localhost" in self.frontend_url or "127.0.0.1" in self.frontend_url:
            self.frontend_url = render_url
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        """Parse comma-separated CORS origins."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def allowed_host_list(self) -> list[str]:
        """Parse ALLOWED_HOSTS; empty or * means skip TrustedHostMiddleware."""
        raw = [h.strip() for h in self.allowed_hosts.split(",") if h.strip()]
        if not raw or raw == ["*"]:
            return []
        return raw

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"


@lru_cache
def get_settings() -> Settings:
    """Cached settings instance for dependency injection."""
    return Settings()


settings = get_settings()
