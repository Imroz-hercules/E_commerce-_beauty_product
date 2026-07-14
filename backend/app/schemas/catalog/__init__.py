"""Catalog schema package."""

from app.schemas.catalog.brand import (
    BrandCreate,
    BrandResponse,
    BrandStatusUpdate,
    BrandUpdate,
)
from app.schemas.catalog.category import (
    CategoryCreate,
    CategoryResponse,
    CategorySortOrderUpdate,
    CategoryStatusUpdate,
    CategoryUpdate,
)
from app.schemas.catalog.product import (
    ProductCreate,
    ProductFeaturedUpdate,
    ProductImageCreate,
    ProductImageReorder,
    ProductImageResponse,
    ProductImageUpdate,
    ProductListParams,
    ProductResponse,
    ProductStatusUpdate,
    ProductStockUpdate,
    ProductUpdate,
    ShopQuery,
)

__all__ = [
    "BrandCreate",
    "BrandResponse",
    "BrandStatusUpdate",
    "BrandUpdate",
    "CategoryCreate",
    "CategoryResponse",
    "CategorySortOrderUpdate",
    "CategoryStatusUpdate",
    "CategoryUpdate",
    "ProductCreate",
    "ProductFeaturedUpdate",
    "ProductImageCreate",
    "ProductImageReorder",
    "ProductImageResponse",
    "ProductImageUpdate",
    "ProductListParams",
    "ProductResponse",
    "ProductStatusUpdate",
    "ProductStockUpdate",
    "ProductUpdate",
    "ShopQuery",
]
