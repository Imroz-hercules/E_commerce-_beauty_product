"""Inventory reserve / release helpers for order checkout."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import BusinessException, NotFoundException
from app.models.enums import InventoryAdjustmentType
from app.models.inventory.inventory import Inventory
from app.models.inventory.inventory_history import InventoryHistory
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.services.base import BaseService


class InventoryReservationService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.inventory = InventoryRepository(db)

    def reserve(
        self,
        product_id: uuid.UUID,
        quantity: int,
        *,
        reference: str | None = None,
        reference_type: str | None = None,
        reference_id: uuid.UUID | None = None,
        actor_id: uuid.UUID | None = None,
    ) -> Inventory:
        inv = self.inventory.get_by_product_id(product_id)
        if inv is None:
            raise NotFoundException("Inventory not found for product")
        if inv.available < quantity:
            raise BusinessException(
                f"Insufficient available stock to reserve (available: {inv.available})"
            )
        before = inv.reserved
        inv.reserved = before + quantity
        inv.available = max(inv.stock - inv.reserved, 0)
        if actor_id is not None:
            inv.updated_by = actor_id
        self._history(
            inv,
            InventoryAdjustmentType.RESERVE,
            quantity_delta=quantity,
            quantity_before=before,
            quantity_after=inv.reserved,
            reference=reference,
            reference_type=reference_type,
            reference_id=reference_id,
            reason="Order reserve",
            actor_id=actor_id,
        )
        self.db.flush()
        return inv

    def release(
        self,
        product_id: uuid.UUID,
        quantity: int,
        *,
        reference: str | None = None,
        reference_type: str | None = None,
        reference_id: uuid.UUID | None = None,
        actor_id: uuid.UUID | None = None,
    ) -> Inventory:
        inv = self.inventory.get_by_product_id(product_id)
        if inv is None:
            raise NotFoundException("Inventory not found for product")
        before = inv.reserved
        inv.reserved = max(before - quantity, 0)
        inv.available = max(inv.stock - inv.reserved, 0)
        if actor_id is not None:
            inv.updated_by = actor_id
        self._history(
            inv,
            InventoryAdjustmentType.RELEASE,
            quantity_delta=-quantity,
            quantity_before=before,
            quantity_after=inv.reserved,
            reference=reference,
            reference_type=reference_type,
            reference_id=reference_id,
            reason="Order cancel release",
            actor_id=actor_id,
        )
        self.db.flush()
        return inv

    def _history(
        self,
        inv: Inventory,
        adjustment_type: InventoryAdjustmentType,
        *,
        quantity_delta: int,
        quantity_before: int,
        quantity_after: int,
        reference: str | None,
        reason: str | None,
        actor_id: uuid.UUID | None,
        reference_type: str | None = None,
        reference_id: uuid.UUID | None = None,
    ) -> None:
        entry = InventoryHistory(
            inventory_id=inv.id,
            product_id=inv.product_id,
            adjustment_type=adjustment_type,
            quantity_delta=quantity_delta,
            quantity_before=quantity_before,
            quantity_after=quantity_after,
            reason=reason,
            reference=reference,
            reference_type=reference_type,
            reference_id=reference_id,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.db.add(entry)
