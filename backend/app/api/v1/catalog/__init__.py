"""Catalog API routers."""

from app.api.v1.catalog.brands import router as brands_router
from app.api.v1.catalog.categories import router as categories_router
from app.api.v1.catalog.products import router as products_router
from app.api.v1.catalog.shop import router as shop_router

__all__ = [
    "brands_router",
    "categories_router",
    "products_router",
    "shop_router",
]
