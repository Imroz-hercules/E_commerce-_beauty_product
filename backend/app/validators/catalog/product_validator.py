"""Product business-rule validation."""

from __future__ import annotations

import uuid
from decimal import Decimal

from sqlalchemy.orm import Session

from app.exceptions.base import ConflictException, NotFoundException, ValidationException
from app.repositories.catalog.brand_repository import BrandRepository
from app.repositories.catalog.category_repository import CategoryRepository
from app.repositories.catalog.product_repository import ProductRepository
from app.schemas.catalog.product import ProductCreate, ProductStockUpdate, ProductUpdate


class ProductValidator:
    def __init__(self, db: Session) -> None:
        self.products = ProductRepository(db)
        self.categories = CategoryRepository(db)
        self.brands = BrandRepository(db)

    def validate_create(self, payload: ProductCreate, slug: str) -> None:
        self._validate_pricing(payload.price, payload.mrp, payload.gst_percent)
        if self.products.slug_exists(slug):
            raise ConflictException(f"Product slug '{slug}' already exists")
        if self.products.sku_exists(payload.sku):
            raise ConflictException(f"SKU '{payload.sku}' already exists")
        self._ensure_category(payload.category_id)
        self._ensure_brand(payload.brand_id)

    def validate_update(
        self,
        product_id: uuid.UUID,
        payload: ProductUpdate,
        *,
        slug: str | None = None,
        sku: str | None = None,
        price: Decimal | None = None,
        mrp: Decimal | None = None,
        gst_percent: Decimal | None = None,
    ) -> None:
        if price is not None or mrp is not None or gst_percent is not None:
            # Resolve against existing when partial
            existing = self.products.get_by_id(product_id, with_details=False)
            if existing is None:
                raise NotFoundException("Product not found")
            self._validate_pricing(
                price if price is not None else existing.price,
                mrp if mrp is not None else existing.mrp,
                gst_percent if gst_percent is not None else existing.gst_percent,
            )
        if slug is not None and self.products.slug_exists(slug, exclude_id=product_id):
            raise ConflictException(f"Product slug '{slug}' already exists")
        if sku is not None and self.products.sku_exists(sku, exclude_id=product_id):
            raise ConflictException(f"SKU '{sku}' already exists")
        if "category_id" in payload.model_fields_set:
            self._ensure_category(payload.category_id)
        if "brand_id" in payload.model_fields_set:
            self._ensure_brand(payload.brand_id)

    def validate_stock(self, payload: ProductStockUpdate) -> None:
        reserved = payload.reserved_quantity if payload.reserved_quantity is not None else 0
        if reserved > payload.quantity:
            raise ValidationException("reserved_quantity cannot exceed quantity")

    def _ensure_category(self, category_id: uuid.UUID | None) -> None:
        if category_id is None:
            return
        if self.categories.get_by_id(category_id) is None:
            raise NotFoundException("Category not found")

    def _ensure_brand(self, brand_id: uuid.UUID | None) -> None:
        if brand_id is None:
            return
        if self.brands.get_by_id(brand_id) is None:
            raise NotFoundException("Brand not found")

    @staticmethod
    def _validate_pricing(price: Decimal, mrp: Decimal, gst_percent: Decimal) -> None:
        if price <= 0:
            raise ValidationException("Price must be positive")
        if mrp <= 0:
            raise ValidationException("MRP must be positive")
        if gst_percent < 0 or gst_percent > 100:
            raise ValidationException("GST percent must be between 0 and 100")
        if price > mrp:
            raise ValidationException("Price cannot exceed MRP")
