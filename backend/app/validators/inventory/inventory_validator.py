"""Inventory adjustment validation."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException, ValidationException
from app.models.enums import InventoryAdjustmentType, InventoryReferenceType
from app.repositories.inventory.inventory_ops_repository import InventoryOpsRepository
from app.schemas.inventory.inventory import InventoryAdjustRequest

ALLOWED_REFERENCE_TYPES = {
    InventoryReferenceType.MANUAL,
    InventoryReferenceType.RESTOCK,
    InventoryReferenceType.CORRECTION,
    InventoryReferenceType.RETURN,
}

ALLOWED_ADJUSTMENT_TYPES = {
    InventoryAdjustmentType.RECEIVE,
    InventoryAdjustmentType.RETURN,
    InventoryAdjustmentType.ADJUSTMENT,
    InventoryAdjustmentType.DAMAGE,
    InventoryAdjustmentType.SALE,
}


class InventoryValidator:
    def __init__(self, db: Session) -> None:
        self.inventory = InventoryOpsRepository(db)

    def get_inventory(self, product_id: uuid.UUID):
        inv = self.inventory.get_by_product_id(product_id)
        if inv is None:
            raise NotFoundException("Inventory not found for product")
        return inv

    def validate_adjust(
        self, product_id: uuid.UUID, payload: InventoryAdjustRequest
    ) -> tuple:
        inv = self.get_inventory(product_id)
        if payload.reference_type not in ALLOWED_REFERENCE_TYPES:
            raise ValidationException(
                f"reference_type must be one of: {[t.value for t in ALLOWED_REFERENCE_TYPES]}"
            )
        if payload.adjustment_type not in ALLOWED_ADJUSTMENT_TYPES:
            raise ValidationException(
                f"adjustment_type not allowed for manual adjust: {payload.adjustment_type}"
            )

        if payload.new_stock is not None:
            new_stock = payload.new_stock
            delta = new_stock - inv.stock
        else:
            assert payload.quantity_delta is not None
            delta = payload.quantity_delta
            new_stock = inv.stock + delta

        if new_stock < 0:
            raise ValidationException("Stock cannot be negative")
        if new_stock < inv.reserved:
            raise ValidationException(
                f"Stock cannot be less than reserved quantity ({inv.reserved})"
            )
        return inv, delta, new_stock
