"""Category business-rule validation."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import ConflictException, NotFoundException, ValidationException
from app.repositories.catalog.category_repository import CategoryRepository
from app.schemas.catalog.category import CategoryCreate, CategoryUpdate


class CategoryValidator:
    def __init__(self, db: Session) -> None:
        self.categories = CategoryRepository(db)

    def validate_create(self, payload: CategoryCreate, slug: str) -> None:
        if self.categories.slug_exists(slug):
            raise ConflictException(f"Category slug '{slug}' already exists")
        if payload.parent_id is not None:
            parent = self.categories.get_by_id(payload.parent_id)
            if parent is None:
                raise NotFoundException("Parent category not found")

    def validate_update(
        self,
        category_id: uuid.UUID,
        payload: CategoryUpdate,
        slug: str | None,
    ) -> None:
        if slug is not None and self.categories.slug_exists(slug, exclude_id=category_id):
            raise ConflictException(f"Category slug '{slug}' already exists")
        if payload.parent_id is not None:
            if payload.parent_id == category_id:
                raise ValidationException("Category cannot be its own parent")
            parent = self.categories.get_by_id(payload.parent_id)
            if parent is None:
                raise NotFoundException("Parent category not found")

    def validate_delete(self, category_id: uuid.UUID) -> None:
        if self.categories.count_products(category_id) > 0:
            raise ConflictException("Category contains products")
