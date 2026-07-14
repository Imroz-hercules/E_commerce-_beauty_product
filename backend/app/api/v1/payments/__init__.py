"""Payments API package."""

from app.api.v1.payments.router import router as payments_router

__all__ = ["payments_router"]
