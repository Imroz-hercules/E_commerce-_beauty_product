"""Category repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.catalog.category import Category
from app.models.catalog.product import Product
from app.repositories.base import BaseRepository


class CategoryRepository(BaseRepository[Category]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Category)

    def _not_deleted(self):
        return Category.is_deleted.is_(False)

    def get_by_id(self, category_id: uuid.UUID) -> Category | None:
        statement = select(Category).where(Category.id == category_id, self._not_deleted())
        return self.db.scalars(statement).first()

    def get_by_slug(self, slug: str) -> Category | None:
        statement = select(Category).where(Category.slug == slug, self._not_deleted())
        return self.db.scalars(statement).first()

    def slug_exists(self, slug: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Category.id).where(Category.slug == slug, self._not_deleted())
        if exclude_id is not None:
            statement = statement.where(Category.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def list_all(
        self,
        *,
        active_only: bool = False,
        skip: int = 0,
        limit: int = 100,
    ) -> list[Category]:
        statement = select(Category).where(self._not_deleted())
        if active_only:
            statement = statement.where(Category.is_active.is_(True))
        statement = statement.order_by(Category.sort_order.asc(), Category.name.asc())
        statement = statement.offset(skip).limit(limit)
        return list(self.db.scalars(statement).all())

    def count_all(self, *, active_only: bool = False) -> int:
        statement = select(func.count()).select_from(Category).where(self._not_deleted())
        if active_only:
            statement = statement.where(Category.is_active.is_(True))
        return int(self.db.scalar(statement) or 0)

    def count_products(self, category_id: uuid.UUID) -> int:
        statement = (
            select(func.count())
            .select_from(Product)
            .where(
                Product.category_id == category_id,
                Product.is_deleted.is_(False),
            )
        )
        return int(self.db.scalar(statement) or 0)
