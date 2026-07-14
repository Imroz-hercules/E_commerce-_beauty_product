"""Wishlist repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.customer.wishlist import Wishlist
from app.repositories.base import BaseRepository


class WishlistRepository(BaseRepository[Wishlist]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Wishlist)

    def list_for_customer(self, customer_id: uuid.UUID) -> list[Wishlist]:
        statement = (
            select(Wishlist)
            .where(
                Wishlist.customer_id == customer_id,
                Wishlist.is_deleted.is_(False),
            )
            .options(selectinload(Wishlist.product))
            .order_by(Wishlist.created_at.desc())
        )
        return list(self.db.scalars(statement).all())

    def count_for_customer(self, customer_id: uuid.UUID) -> int:
        statement = select(func.count()).select_from(Wishlist).where(
            Wishlist.customer_id == customer_id,
            Wishlist.is_deleted.is_(False),
        )
        return int(self.db.scalar(statement) or 0)

    def get_by_customer_product(
        self,
        customer_id: uuid.UUID,
        product_id: uuid.UUID,
        *,
        include_deleted: bool = False,
    ) -> Wishlist | None:
        statement = select(Wishlist).where(
            Wishlist.customer_id == customer_id,
            Wishlist.product_id == product_id,
        )
        if not include_deleted:
            statement = statement.where(Wishlist.is_deleted.is_(False))
        return self.db.scalars(statement).first()
