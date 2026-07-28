"""Product and ProductImage models."""

from __future__ import annotations

import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import ProductStatus

if TYPE_CHECKING:
    from app.models.catalog.brand import Brand
    from app.models.catalog.category import Category
    from app.models.inventory.inventory import Inventory
    from app.models.review.review import Review


class Product(BaseModel):
    """Catalog product."""

    __tablename__ = "products"
    __table_args__ = (
        UniqueConstraint("sku", name="uq_products_sku"),
        UniqueConstraint("slug", name="uq_products_slug"),
        Index("idx_products_name", "name"),
        Index("idx_products_category_id", "category_id"),
        Index("idx_products_brand_id", "brand_id"),
        Index("idx_products_status", "status"),
        Index("idx_products_created_at", "created_at"),
        Index("idx_products_sku", "sku"),
        Index("idx_products_barcode", "barcode"),
    )

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), nullable=False)
    sku: Mapped[str] = mapped_column(String(100), nullable=False)
    short_description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    mrp: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    discount_percent: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), default=Decimal("0"), server_default="0", nullable=False
    )
    gst_percent: Mapped[Decimal] = mapped_column(
        Numeric(5, 2), default=Decimal("18"), server_default="18", nullable=False
    )
    hsn_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    barcode: Mapped[str | None] = mapped_column(String(100), nullable=True)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    tags: Mapped[list[str] | None] = mapped_column(ARRAY(String), nullable=True)
    status: Mapped[ProductStatus] = mapped_column(
        Enum(ProductStatus, name="product_status", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=ProductStatus.DRAFT,
    )
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    is_best_seller: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    is_new_arrival: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    seo_title: Mapped[str | None] = mapped_column(String(200), nullable=True)
    seo_description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    weight_grams: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    low_stock_threshold: Mapped[int] = mapped_column(Integer, default=10, server_default="10")

    category_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True
    )
    brand_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("brands.id", ondelete="SET NULL"), nullable=True
    )

    category: Mapped[Category | None] = relationship(back_populates="products")
    brand: Mapped[Brand | None] = relationship(back_populates="products")
    images: Mapped[list[ProductImage]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="ProductImage.sort_order",
    )
    inventory: Mapped[Inventory | None] = relationship(
        back_populates="product",
        uselist=False,
        cascade="all, delete-orphan",
    )
    reviews: Mapped[list[Review]] = relationship(back_populates="product")


class ProductImage(BaseModel):
    """Product gallery image."""

    __tablename__ = "product_images"
    __table_args__ = (
        Index("idx_product_images_product_id", "product_id"),
        Index("idx_product_images_sort_order", "sort_order"),
    )

    product_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    alt_text: Mapped[str | None] = mapped_column(String(255), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")

    product: Mapped[Product] = relationship(back_populates="images")
