"""Brand business-rule validation."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import ConflictException
from app.repositories.catalog.brand_repository import BrandRepository
from app.schemas.catalog.brand import BrandCreate, BrandUpdate


class BrandValidator:
    def __init__(self, db: Session) -> None:
        self.brands = BrandRepository(db)

    def validate_create(self, payload: BrandCreate, slug: str) -> None:
        if self.brands.slug_exists(slug):
            raise ConflictException(f"Brand slug '{slug}' already exists")
        if self.brands.name_exists(payload.name):
            raise ConflictException(f"Brand name '{payload.name}' already exists")

    def validate_update(
        self,
        brand_id: uuid.UUID,
        payload: BrandUpdate,
        slug: str | None,
    ) -> None:
        if slug is not None and self.brands.slug_exists(slug, exclude_id=brand_id):
            raise ConflictException(f"Brand slug '{slug}' already exists")
        if payload.name is not None and self.brands.name_exists(
            payload.name, exclude_id=brand_id
        ):
            raise ConflictException(f"Brand name '{payload.name}' already exists")

    def validate_delete(self, brand_id: uuid.UUID) -> None:
        if self.brands.count_products(brand_id) > 0:
            raise ConflictException("Brand contains products")
