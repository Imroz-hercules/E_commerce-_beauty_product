"""Product and shop query schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from app.models.enums import ProductStatus

SortOption = Literal[
    "newest",
    "oldest",
    "price",
    "rating",
    "popular",
    "best_selling",
    "name",
]
SortDirection = Literal["asc", "desc"]


class ProductImageCreate(BaseModel):
    image_url: str = Field(min_length=1, max_length=500)
    alt_text: str | None = Field(default=None, max_length=255)
    display_order: int = 0
    is_thumbnail: bool = False


class ProductImageUpdate(BaseModel):
    image_url: str | None = Field(default=None, min_length=1, max_length=500)
    alt_text: str | None = Field(default=None, max_length=255)
    display_order: int | None = None
    is_thumbnail: bool | None = None


class ProductImageReorder(BaseModel):
    image_ids: list[uuid.UUID] = Field(min_length=1)


class ProductImageResponse(BaseModel):
    id: uuid.UUID
    product_id: uuid.UUID
    image_url: str
    alt_text: str | None = None
    display_order: int
    is_thumbnail: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class InventoryBrief(BaseModel):
    quantity: int = 0
    reserved_quantity: int = 0
    available_quantity: int = 0
    low_stock_threshold: int = 10


class ProductCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    slug: str | None = Field(default=None, max_length=255)
    sku: str = Field(min_length=1, max_length=100)
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = None
    price: Decimal = Field(gt=0)
    mrp: Decimal = Field(gt=0)
    discount_percent: Decimal = Field(default=Decimal("0"), ge=0, le=100)
    gst_percent: Decimal = Field(default=Decimal("18"), ge=0, le=100)
    thumbnail_url: str | None = Field(default=None, max_length=500)
    tags: list[str] | None = None
    status: ProductStatus = ProductStatus.DRAFT
    is_featured: bool = False
    is_best_seller: bool = False
    is_new_arrival: bool = False
    seo_title: str | None = Field(default=None, max_length=200)
    seo_description: str | None = Field(default=None, max_length=500)
    weight_grams: int = Field(default=0, ge=0)
    low_stock_threshold: int = Field(default=10, ge=0)
    initial_stock: int = Field(default=0, ge=0)
    category_id: uuid.UUID | None = None
    brand_id: uuid.UUID | None = None


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    slug: str | None = Field(default=None, max_length=255)
    sku: str | None = Field(default=None, min_length=1, max_length=100)
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0)
    mrp: Decimal | None = Field(default=None, gt=0)
    discount_percent: Decimal | None = Field(default=None, ge=0, le=100)
    gst_percent: Decimal | None = Field(default=None, ge=0, le=100)
    thumbnail_url: str | None = Field(default=None, max_length=500)
    tags: list[str] | None = None
    status: ProductStatus | None = None
    is_featured: bool | None = None
    is_best_seller: bool | None = None
    is_new_arrival: bool | None = None
    seo_title: str | None = Field(default=None, max_length=200)
    seo_description: str | None = Field(default=None, max_length=500)
    weight_grams: int | None = Field(default=None, ge=0)
    low_stock_threshold: int | None = Field(default=None, ge=0)
    category_id: uuid.UUID | None = None
    brand_id: uuid.UUID | None = None


class ProductStatusUpdate(BaseModel):
    status: ProductStatus


class ProductFeaturedUpdate(BaseModel):
    is_featured: bool


class ProductStockUpdate(BaseModel):
    quantity: int = Field(ge=0)
    reserved_quantity: int | None = Field(default=None, ge=0)
    low_stock_threshold: int | None = Field(default=None, ge=0)


class BrandBrief(BaseModel):
    id: uuid.UUID
    name: str
    slug: str

    model_config = {"from_attributes": True}


class CategoryBrief(BaseModel):
    id: uuid.UUID
    name: str
    slug: str

    model_config = {"from_attributes": True}


class ProductResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    sku: str
    short_description: str | None = None
    description: str | None = None
    price: Decimal
    mrp: Decimal
    discount_percent: Decimal
    gst_percent: Decimal
    thumbnail_url: str | None = None
    tags: list[str] | None = None
    status: ProductStatus
    is_featured: bool
    is_best_seller: bool
    is_new_arrival: bool
    seo_title: str | None = None
    seo_description: str | None = None
    weight_grams: int
    low_stock_threshold: int
    category_id: uuid.UUID | None = None
    brand_id: uuid.UUID | None = None
    category: CategoryBrief | None = None
    brand: BrandBrief | None = None
    images: list[ProductImageResponse] = Field(default_factory=list)
    inventory: InventoryBrief | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ProductListParams(BaseModel):
    """Shared list/filter query object for admin products and shop."""

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: str | None = None
    brand: str | None = None
    category: str | None = None
    status: ProductStatus | None = None
    sort: SortOption = "newest"
    direction: SortDirection = "desc"
    min_price: Decimal | None = None
    max_price: Decimal | None = None
    featured: bool | None = None
    best_seller: bool | None = None
    new_arrival: bool | None = None
    in_stock: bool | None = None
    min_rating: float | None = Field(default=None, ge=0, le=5)
    min_discount: Decimal | None = Field(default=None, ge=0, le=100)

    @field_validator("search", "brand", "category", mode="before")
    @classmethod
    def empty_to_none(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = str(value).strip()
        return value or None


class ShopQuery(ProductListParams):
    """Public shop query — status forced to active in service."""

    pass
