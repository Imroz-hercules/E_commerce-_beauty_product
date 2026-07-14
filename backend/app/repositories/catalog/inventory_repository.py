"""Inventory repository (catalog stock operations)."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.inventory.inventory import Inventory
from app.repositories.base import BaseRepository


class InventoryRepository(BaseRepository[Inventory]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Inventory)

    def get_by_product_id(self, product_id: uuid.UUID) -> Inventory | None:
        statement = select(Inventory).where(
            Inventory.product_id == product_id,
            Inventory.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def create_for_product(
        self,
        product_id: uuid.UUID,
        *,
        stock: int = 0,
        reserved: int = 0,
        low_stock_threshold: int = 10,
    ) -> Inventory:
        available = max(stock - reserved, 0)
        inventory = Inventory(
            product_id=product_id,
            stock=stock,
            reserved=reserved,
            available=available,
            low_stock_threshold=low_stock_threshold,
        )
        return self.add(inventory)
