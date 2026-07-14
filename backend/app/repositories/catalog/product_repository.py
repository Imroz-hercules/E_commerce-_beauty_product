"""Product repository — CRUD lookups; search composition lives in ProductSearchService."""

from __future__ import annotations

import uuid

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, selectinload

from app.models.catalog.product import Product
from app.models.inventory.inventory import Inventory
from app.repositories.base import BaseRepository


class ProductRepository(BaseRepository[Product]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Product)

    def _not_deleted(self):
        return Product.is_deleted.is_(False)

    def _detail_options(self):
        return (
            selectinload(Product.category),
            selectinload(Product.brand),
            selectinload(Product.images),
            selectinload(Product.inventory),
        )

    def get_by_id(self, product_id: uuid.UUID, *, with_details: bool = True) -> Product | None:
        statement = select(Product).where(Product.id == product_id, self._not_deleted())
        if with_details:
            statement = statement.options(*self._detail_options())
        return self.db.scalars(statement).first()

    def get_by_slug(self, slug: str, *, with_details: bool = True) -> Product | None:
        statement = select(Product).where(Product.slug == slug, self._not_deleted())
        if with_details:
            statement = statement.options(*self._detail_options())
        return self.db.scalars(statement).first()

    def get_by_sku(self, sku: str) -> Product | None:
        statement = select(Product).where(Product.sku == sku, self._not_deleted())
        return self.db.scalars(statement).first()

    def slug_exists(self, slug: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Product.id).where(Product.slug == slug, self._not_deleted())
        if exclude_id is not None:
            statement = statement.where(Product.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def sku_exists(self, sku: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Product.id).where(Product.sku == sku, self._not_deleted())
        if exclude_id is not None:
            statement = statement.where(Product.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def list_ids(
        self,
        *,
        exclude_id: uuid.UUID | None = None,
        category_id: uuid.UUID | None = None,
        brand_id: uuid.UUID | None = None,
        active_only: bool = True,
        limit: int = 8,
    ) -> list[Product]:
        statement = select(Product).where(self._not_deleted())
        if active_only:
            from app.models.enums import ProductStatus

            statement = statement.where(Product.status == ProductStatus.ACTIVE)
        if exclude_id is not None:
            statement = statement.where(Product.id != exclude_id)
        if category_id is not None:
            statement = statement.where(Product.category_id == category_id)
        elif brand_id is not None:
            statement = statement.where(Product.brand_id == brand_id)
        statement = statement.options(*self._detail_options())
        statement = statement.order_by(Product.created_at.desc()).limit(limit)
        return list(self.db.scalars(statement).all())

    def execute_list(self, statement: Select[tuple[Product]]) -> list[Product]:
        return list(self.db.scalars(statement).unique().all())

    def count_statement(self, statement: Select) -> int:
        count_stmt = select(func.count()).select_from(statement.order_by(None).subquery())
        return int(self.db.scalar(count_stmt) or 0)

    def base_select(self, *, with_details: bool = True) -> Select[tuple[Product]]:
        statement = select(Product).where(self._not_deleted())
        if with_details:
            statement = statement.options(*self._detail_options())
        return statement

    def join_inventory(self, statement: Select[tuple[Product]]) -> Select[tuple[Product]]:
        return statement.outerjoin(Inventory, Inventory.product_id == Product.id)
