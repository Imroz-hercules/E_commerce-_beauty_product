"""Inventory ops repository (list / history / low-stock)."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.enums import InventoryAdjustmentType
from app.models.inventory.inventory import Inventory
from app.models.inventory.inventory_history import InventoryHistory
from app.repositories.base import BaseRepository

_PRODUCT_LOAD = joinedload(Inventory.product)


class InventoryOpsRepository(BaseRepository[Inventory]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Inventory)

    def get_by_product_id(self, product_id: uuid.UUID) -> Inventory | None:
        statement = (
            select(Inventory)
            .options(_PRODUCT_LOAD)
            .where(
                Inventory.product_id == product_id,
                Inventory.is_deleted.is_(False),
            )
        )
        return self.db.scalars(statement).first()

    def list_paginated(
        self, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[Inventory], int]:
        filters = [Inventory.is_deleted.is_(False)]
        total = int(
            self.db.scalar(
                select(func.count()).select_from(Inventory).where(*filters)
            )
            or 0
        )
        statement = (
            select(Inventory)
            .options(_PRODUCT_LOAD)
            .where(*filters)
            .order_by(Inventory.updated_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).unique().all()), total

    def list_low_stock(self) -> list[Inventory]:
        statement = (
            select(Inventory)
            .options(_PRODUCT_LOAD)
            .where(
                Inventory.is_deleted.is_(False),
                Inventory.available > 0,
                Inventory.available <= Inventory.low_stock_threshold,
            )
            .order_by(Inventory.available.asc())
        )
        return list(self.db.scalars(statement).unique().all())

    def list_out_of_stock(self) -> list[Inventory]:
        statement = (
            select(Inventory)
            .options(_PRODUCT_LOAD)
            .where(
                Inventory.is_deleted.is_(False),
                Inventory.available <= 0,
            )
            .order_by(Inventory.updated_at.desc())
        )
        return list(self.db.scalars(statement).unique().all())


class InventoryHistoryRepository(BaseRepository[InventoryHistory]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, InventoryHistory)

    def get_active(self, history_id: uuid.UUID) -> InventoryHistory | None:
        statement = select(InventoryHistory).where(
            InventoryHistory.id == history_id,
            InventoryHistory.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_filtered(
        self,
        *,
        product_id: uuid.UUID | None = None,
        adjustment_type: InventoryAdjustmentType | None = None,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[InventoryHistory], int]:
        filters = [InventoryHistory.is_deleted.is_(False)]
        if product_id is not None:
            filters.append(InventoryHistory.product_id == product_id)
        if adjustment_type is not None:
            filters.append(InventoryHistory.adjustment_type == adjustment_type)
        total = int(
            self.db.scalar(
                select(func.count()).select_from(InventoryHistory).where(*filters)
            )
            or 0
        )
        statement = (
            select(InventoryHistory)
            .where(*filters)
            .order_by(InventoryHistory.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).all()), total
