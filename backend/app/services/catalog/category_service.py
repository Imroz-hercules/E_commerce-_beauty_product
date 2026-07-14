"""Category service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException
from app.models.catalog.category import Category
from app.repositories.catalog.category_repository import CategoryRepository
from app.schemas.catalog.category import (
    CategoryCreate,
    CategoryResponse,
    CategorySortOrderUpdate,
    CategoryStatusUpdate,
    CategoryUpdate,
)
from app.schemas.common import PaginationMeta, build_pagination
from app.services.base import BaseService
from app.services.catalog.mappers import category_to_response
from app.utils.helpers import apply_soft_delete
from app.utils.slug import SlugService
from app.validators.catalog.category_validator import CategoryValidator


class CategoryService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.categories = CategoryRepository(db)
        self.validator = CategoryValidator(db)
        self.slugs = SlugService()

    def list_categories(
        self,
        *,
        page: int = 1,
        page_size: int = 50,
        active_only: bool = False,
    ) -> tuple[list[CategoryResponse], PaginationMeta]:
        total = self.categories.count_all(active_only=active_only)
        rows = self.categories.list_all(
            active_only=active_only,
            skip=(page - 1) * page_size,
            limit=page_size,
        )
        return [category_to_response(c) for c in rows], build_pagination(
            page=page, page_size=page_size, total=total
        )

    def get(self, category_id: uuid.UUID) -> CategoryResponse:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException("Category not found")
        return category_to_response(category)

    def create(
        self, payload: CategoryCreate, *, actor_id: uuid.UUID | None = None
    ) -> CategoryResponse:
        if payload.slug:
            slug = payload.slug
            if self.categories.slug_exists(slug):
                slug = self.slugs.generate(
                    slug, exists=lambda s: self.categories.slug_exists(s)
                )
        else:
            slug = self.slugs.generate(
                payload.name,
                exists=lambda s: self.categories.slug_exists(s),
            )
        self.validator.validate_create(payload, slug)
        category = Category(
            name=payload.name.strip(),
            slug=slug,
            description=payload.description,
            image_url=payload.image_url,
            icon=payload.icon,
            seo_title=payload.seo_title,
            seo_description=payload.seo_description,
            sort_order=payload.sort_order,
            parent_id=payload.parent_id,
            is_active=payload.is_active,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.categories.add(category)
        self.db.commit()
        self.db.refresh(category)
        return category_to_response(category)

    def update(
        self,
        category_id: uuid.UUID,
        payload: CategoryUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CategoryResponse:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException("Category not found")

        slug = payload.slug
        if slug is None and payload.name is not None:
            slug = self.slugs.generate(
                payload.name,
                exists=lambda s: self.categories.slug_exists(s, exclude_id=category_id),
            )
        self.validator.validate_update(category_id, payload, slug)

        data = payload.model_dump(exclude_unset=True)
        if slug is not None:
            data["slug"] = slug
        for key, value in data.items():
            if isinstance(value, str) and key == "name":
                value = value.strip()
            setattr(category, key, value)
        if actor_id is not None:
            category.updated_by = actor_id

        self.db.commit()
        self.db.refresh(category)
        return category_to_response(category)

    def update_status(
        self,
        category_id: uuid.UUID,
        payload: CategoryStatusUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CategoryResponse:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException("Category not found")
        category.is_active = payload.is_active
        if actor_id is not None:
            category.updated_by = actor_id
        self.db.commit()
        self.db.refresh(category)
        return category_to_response(category)

    def update_sort_order(
        self,
        category_id: uuid.UUID,
        payload: CategorySortOrderUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CategoryResponse:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException("Category not found")
        category.sort_order = payload.sort_order
        if actor_id is not None:
            category.updated_by = actor_id
        self.db.commit()
        self.db.refresh(category)
        return category_to_response(category)

    def delete(
        self, category_id: uuid.UUID, *, actor_id: uuid.UUID | None = None
    ) -> None:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundException("Category not found")
        self.validator.validate_delete(category_id)
        apply_soft_delete(category)
        if actor_id is not None:
            category.updated_by = actor_id
        self.db.commit()
