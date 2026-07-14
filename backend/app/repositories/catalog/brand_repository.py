"""Brand repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.catalog.brand import Brand
from app.models.catalog.product import Product
from app.repositories.base import BaseRepository


class BrandRepository(BaseRepository[Brand]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Brand)

    def _not_deleted(self):
        return Brand.is_deleted.is_(False)

    def get_by_id(self, brand_id: uuid.UUID) -> Brand | None:
        statement = select(Brand).where(Brand.id == brand_id, self._not_deleted())
        return self.db.scalars(statement).first()

    def get_by_slug(self, slug: str) -> Brand | None:
        statement = select(Brand).where(Brand.slug == slug, self._not_deleted())
        return self.db.scalars(statement).first()

    def get_by_name(self, name: str) -> Brand | None:
        statement = select(Brand).where(Brand.name == name, self._not_deleted())
        return self.db.scalars(statement).first()

    def slug_exists(self, slug: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Brand.id).where(Brand.slug == slug, self._not_deleted())
        if exclude_id is not None:
            statement = statement.where(Brand.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def name_exists(self, name: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Brand.id).where(Brand.name == name, self._not_deleted())
        if exclude_id is not None:
            statement = statement.where(Brand.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def list_all(
        self,
        *,
        active_only: bool = False,
        skip: int = 0,
        limit: int = 100,
    ) -> list[Brand]:
        statement = select(Brand).where(self._not_deleted())
        if active_only:
            statement = statement.where(Brand.is_active.is_(True))
        statement = statement.order_by(Brand.name.asc()).offset(skip).limit(limit)
        return list(self.db.scalars(statement).all())

    def count_all(self, *, active_only: bool = False) -> int:
        statement = select(func.count()).select_from(Brand).where(self._not_deleted())
        if active_only:
            statement = statement.where(Brand.is_active.is_(True))
        return int(self.db.scalar(statement) or 0)

    def count_products(self, brand_id: uuid.UUID) -> int:
        statement = (
            select(func.count())
            .select_from(Product)
            .where(
                Product.brand_id == brand_id,
                Product.is_deleted.is_(False),
            )
        )
        return int(self.db.scalar(statement) or 0)
