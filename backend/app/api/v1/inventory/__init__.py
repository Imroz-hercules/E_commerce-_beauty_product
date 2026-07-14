"""Inventory API package."""

from app.api.v1.inventory.router import router as inventory_router

__all__ = ["inventory_router"]
