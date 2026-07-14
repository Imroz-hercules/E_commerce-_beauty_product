"""Product CRUD orchestration service."""

from __future__ import annotations

import uuid
from decimal import Decimal

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException
from app.models.catalog.product import Product
from app.models.enums import ProductStatus
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.repositories.catalog.product_repository import ProductRepository
from app.schemas.catalog.product import (
    ProductCreate,
    ProductFeaturedUpdate,
    ProductListParams,
    ProductResponse,
    ProductStatusUpdate,
    ProductStockUpdate,
    ProductUpdate,
)
from app.schemas.common import PaginationMeta
from app.services.base import BaseService
from app.services.catalog.mappers import product_to_response
from app.services.catalog.product_search_service import ProductSearchService
from app.utils.helpers import apply_soft_delete
from app.utils.slug import SlugService
from app.validators.catalog.product_validator import ProductValidator


class ProductService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.products = ProductRepository(db)
        self.inventory = InventoryRepository(db)
        self.validator = ProductValidator(db)
        self.slugs = SlugService()
        self.search = ProductSearchService(db)

    def list_products(
        self,
        params: ProductListParams,
        *,
        public_only: bool = False,
    ) -> tuple[list[ProductResponse], PaginationMeta]:
        return self.search.search(params, public_only=public_only)

    def get(self, product_id: uuid.UUID, *, public_only: bool = False) -> ProductResponse:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")
        if public_only and (
            product.status != ProductStatus.ACTIVE or not product.is_active
        ):
            raise NotFoundException("Product not found")
        return product_to_response(product)

    def get_by_slug(self, slug: str, *, public_only: bool = True) -> ProductResponse:
        product = self.products.get_by_slug(slug)
        if product is None:
            raise NotFoundException("Product not found")
        if public_only and (
            product.status != ProductStatus.ACTIVE or not product.is_active
        ):
            raise NotFoundException("Product not found")
        return product_to_response(product)

    def create(
        self, payload: ProductCreate, *, actor_id: uuid.UUID | None = None
    ) -> ProductResponse:
        slug = self._resolve_slug(payload.name, payload.slug)
        self.validator.validate_create(payload, slug)

        product = Product(
            name=payload.name.strip(),
            slug=slug,
            sku=payload.sku.strip(),
            short_description=payload.short_description,
            description=payload.description,
            price=payload.price,
            mrp=payload.mrp,
            discount_percent=payload.discount_percent,
            gst_percent=payload.gst_percent,
            thumbnail_url=payload.thumbnail_url,
            tags=payload.tags,
            status=payload.status,
            is_featured=payload.is_featured,
            is_best_seller=payload.is_best_seller,
            is_new_arrival=payload.is_new_arrival,
            seo_title=payload.seo_title,
            seo_description=payload.seo_description,
            weight_grams=payload.weight_grams,
            low_stock_threshold=payload.low_stock_threshold,
            category_id=payload.category_id,
            brand_id=payload.brand_id,
            is_active=payload.status == ProductStatus.ACTIVE,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.products.add(product)
        self.inventory.create_for_product(
            product.id,
            stock=max(int(payload.initial_stock), 0),
            reserved=0,
            low_stock_threshold=payload.low_stock_threshold,
        )
        self.db.commit()
        created = self.products.get_by_id(product.id)
        assert created is not None
        return product_to_response(created)

    def update(
        self,
        product_id: uuid.UUID,
        payload: ProductUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ProductResponse:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")

        slug = payload.slug
        if slug is None and payload.name is not None:
            slug = self.slugs.generate(
                payload.name,
                exists=lambda s: self.products.slug_exists(s, exclude_id=product_id),
                max_length=255,
            )

        self.validator.validate_update(
            product_id,
            payload,
            slug=slug,
            sku=payload.sku,
            price=payload.price,
            mrp=payload.mrp,
            gst_percent=payload.gst_percent,
        )

        self._apply_general(product, payload, slug=slug)
        self._apply_pricing(product, payload)
        self._apply_seo(product, payload)
        self._apply_status_flags(product, payload)
        if actor_id is not None:
            product.updated_by = actor_id

        self.db.commit()
        refreshed = self.products.get_by_id(product_id)
        assert refreshed is not None
        return product_to_response(refreshed)

    def update_status(
        self,
        product_id: uuid.UUID,
        payload: ProductStatusUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ProductResponse:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")
        product.status = payload.status
        product.is_active = payload.status == ProductStatus.ACTIVE
        if actor_id is not None:
            product.updated_by = actor_id
        self.db.commit()
        refreshed = self.products.get_by_id(product_id)
        assert refreshed is not None
        return product_to_response(refreshed)

    def update_featured(
        self,
        product_id: uuid.UUID,
        payload: ProductFeaturedUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ProductResponse:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")
        product.is_featured = payload.is_featured
        if actor_id is not None:
            product.updated_by = actor_id
        self.db.commit()
        refreshed = self.products.get_by_id(product_id)
        assert refreshed is not None
        return product_to_response(refreshed)

    def update_stock(
        self,
        product_id: uuid.UUID,
        payload: ProductStockUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ProductResponse:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")
        self.validator.validate_stock(payload)

        inventory = self.inventory.get_by_product_id(product_id)
        if inventory is None:
            inventory = self.inventory.create_for_product(product_id)

        reserved = (
            payload.reserved_quantity
            if payload.reserved_quantity is not None
            else inventory.reserved
        )
        inventory.stock = payload.quantity
        inventory.reserved = reserved
        inventory.available = max(payload.quantity - reserved, 0)
        if payload.low_stock_threshold is not None:
            inventory.low_stock_threshold = payload.low_stock_threshold
            product.low_stock_threshold = payload.low_stock_threshold
        if actor_id is not None:
            product.updated_by = actor_id
            inventory.updated_by = actor_id

        self.db.commit()
        refreshed = self.products.get_by_id(product_id)
        assert refreshed is not None
        return product_to_response(refreshed)

    def delete(
        self, product_id: uuid.UUID, *, actor_id: uuid.UUID | None = None
    ) -> None:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")
        apply_soft_delete(product)
        if actor_id is not None:
            product.updated_by = actor_id
        self.db.commit()

    def _resolve_slug(self, name: str, provided: str | None) -> str:
        base = provided or name
        return self.slugs.generate(
            base,
            exists=lambda s: self.products.slug_exists(s),
            max_length=255,
        )

    def _apply_general(
        self, product: Product, payload: ProductUpdate, *, slug: str | None
    ) -> None:
        data = payload.model_dump(
            exclude_unset=True,
            include={
                "name",
                "sku",
                "short_description",
                "description",
                "thumbnail_url",
                "tags",
                "weight_grams",
                "low_stock_threshold",
                "category_id",
                "brand_id",
                "is_best_seller",
                "is_new_arrival",
            },
        )
        if slug is not None and ("slug" in payload.model_fields_set or payload.name is not None):
            product.slug = slug
        elif "slug" in payload.model_fields_set and payload.slug is not None:
            product.slug = payload.slug

        for key, value in data.items():
            if key == "name" and isinstance(value, str):
                value = value.strip()
            if key == "sku" and isinstance(value, str):
                value = value.strip()
            setattr(product, key, value)

    def _apply_pricing(self, product: Product, payload: ProductUpdate) -> None:
        data = payload.model_dump(
            exclude_unset=True,
            include={"price", "mrp", "discount_percent", "gst_percent"},
        )
        for key, value in data.items():
            setattr(product, key, value)
        if "price" in data or "mrp" in data:
            price = product.price
            mrp = product.mrp
            if mrp > 0:
                discount = ((mrp - price) / mrp) * Decimal("100")
                if "discount_percent" not in data:
                    product.discount_percent = discount.quantize(Decimal("0.01"))

    def _apply_seo(self, product: Product, payload: ProductUpdate) -> None:
        data = payload.model_dump(
            exclude_unset=True, include={"seo_title", "seo_description"}
        )
        for key, value in data.items():
            setattr(product, key, value)

    def _apply_status_flags(self, product: Product, payload: ProductUpdate) -> None:
        if "status" in payload.model_fields_set and payload.status is not None:
            product.status = payload.status
            product.is_active = payload.status == ProductStatus.ACTIVE
        if "is_featured" in payload.model_fields_set and payload.is_featured is not None:
            product.is_featured = payload.is_featured
