"""Brand service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException
from app.models.catalog.brand import Brand
from app.repositories.catalog.brand_repository import BrandRepository
from app.schemas.catalog.brand import BrandCreate, BrandResponse, BrandStatusUpdate, BrandUpdate
from app.schemas.common import PaginationMeta, build_pagination
from app.services.base import BaseService
from app.services.catalog.mappers import brand_to_response
from app.utils.helpers import apply_soft_delete
from app.utils.slug import SlugService
from app.validators.catalog.brand_validator import BrandValidator


class BrandService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.brands = BrandRepository(db)
        self.validator = BrandValidator(db)
        self.slugs = SlugService()

    def list_brands(
        self,
        *,
        page: int = 1,
        page_size: int = 50,
        active_only: bool = False,
    ) -> tuple[list[BrandResponse], PaginationMeta]:
        total = self.brands.count_all(active_only=active_only)
        rows = self.brands.list_all(
            active_only=active_only,
            skip=(page - 1) * page_size,
            limit=page_size,
        )
        return [brand_to_response(b) for b in rows], build_pagination(
            page=page, page_size=page_size, total=total
        )

    def get(self, brand_id: uuid.UUID) -> BrandResponse:
        brand = self.brands.get_by_id(brand_id)
        if brand is None:
            raise NotFoundException("Brand not found")
        return brand_to_response(brand)

    def create(
        self, payload: BrandCreate, *, actor_id: uuid.UUID | None = None
    ) -> BrandResponse:
        slug = payload.slug or self.slugs.generate(
            payload.name,
            exists=lambda s: self.brands.slug_exists(s),
        )
        if payload.slug and self.brands.slug_exists(payload.slug):
            slug = self.slugs.generate(
                payload.slug, exists=lambda s: self.brands.slug_exists(s)
            )
        elif payload.slug:
            slug = payload.slug
        self.validator.validate_create(payload, slug)
        brand = Brand(
            name=payload.name.strip(),
            slug=slug,
            description=payload.description,
            logo_url=payload.logo_url,
            banner_url=payload.banner_url,
            website_url=payload.website_url,
            is_active=payload.is_active,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.brands.add(brand)
        self.db.commit()
        self.db.refresh(brand)
        return brand_to_response(brand)

    def update(
        self,
        brand_id: uuid.UUID,
        payload: BrandUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> BrandResponse:
        brand = self.brands.get_by_id(brand_id)
        if brand is None:
            raise NotFoundException("Brand not found")

        slug = payload.slug
        if slug is None and payload.name is not None:
            slug = self.slugs.generate(
                payload.name,
                exists=lambda s: self.brands.slug_exists(s, exclude_id=brand_id),
            )
        self.validator.validate_update(brand_id, payload, slug)

        data = payload.model_dump(exclude_unset=True)
        if slug is not None:
            data["slug"] = slug
        for key, value in data.items():
            setattr(
                brand,
                key,
                value.strip() if isinstance(value, str) and key == "name" else value,
            )
        if actor_id is not None:
            brand.updated_by = actor_id

        self.db.commit()
        self.db.refresh(brand)
        return brand_to_response(brand)

    def update_status(
        self,
        brand_id: uuid.UUID,
        payload: BrandStatusUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> BrandResponse:
        brand = self.brands.get_by_id(brand_id)
        if brand is None:
            raise NotFoundException("Brand not found")
        brand.is_active = payload.is_active
        if actor_id is not None:
            brand.updated_by = actor_id
        self.db.commit()
        self.db.refresh(brand)
        return brand_to_response(brand)

    def delete(self, brand_id: uuid.UUID, *, actor_id: uuid.UUID | None = None) -> None:
        brand = self.brands.get_by_id(brand_id)
        if brand is None:
            raise NotFoundException("Brand not found")
        self.validator.validate_delete(brand_id)
        apply_soft_delete(brand)
        if actor_id is not None:
            brand.updated_by = actor_id
        self.db.commit()
