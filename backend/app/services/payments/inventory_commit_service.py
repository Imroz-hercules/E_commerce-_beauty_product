"""Commit reserved inventory to sale / restock on refund / release on failure."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import BusinessException, NotFoundException
from app.models.enums import InventoryAdjustmentType
from app.models.inventory.inventory_history import InventoryHistory
from app.models.order.order import Order
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.services.base import BaseService
from app.services.customer.inventory_reservation_service import InventoryReservationService


class InventoryCommitService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.inventory = InventoryRepository(db)
        self.reservations = InventoryReservationService(db)

    def commit_sale(
        self,
        order: Order,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        """stock -= qty, reserved -= qty, available = stock - reserved, history SALE."""
        for item in order.items or []:
            if item.product_id is None:
                continue
            inv = self.inventory.get_by_product_id(item.product_id)
            if inv is None:
                raise NotFoundException(
                    f"Inventory not found for product {item.product_id}"
                )
            qty = int(item.quantity)
            if inv.reserved < qty:
                raise BusinessException(
                    f"Reserved stock mismatch for product {item.product_id}"
                )
            stock_before = inv.stock
            reserved_before = inv.reserved
            inv.stock = max(stock_before - qty, 0)
            inv.reserved = max(reserved_before - qty, 0)
            inv.available = max(inv.stock - inv.reserved, 0)
            if actor_id is not None:
                inv.updated_by = actor_id
            self.db.add(
                InventoryHistory(
                    inventory_id=inv.id,
                    product_id=inv.product_id,
                    adjustment_type=InventoryAdjustmentType.SALE,
                    quantity_delta=-qty,
                    quantity_before=stock_before,
                    quantity_after=inv.stock,
                    reason="Order payment captured",
                    reference=order.order_number,
                    reference_type="order",
                    reference_id=order.id,
                    created_by=actor_id,
                    updated_by=actor_id,
                )
            )
        self.db.flush()

    def commit_pos_sale(
        self,
        order: Order,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        """POS/Quick sale: deduct stock without requiring reserved >= qty."""
        for item in order.items or []:
            if item.product_id is None:
                continue
            inv = self.inventory.get_by_product_id(item.product_id)
            if inv is None:
                raise NotFoundException(
                    f"Inventory not found for product {item.product_id}"
                )
            qty = int(item.quantity)
            if inv.available < qty:
                raise BusinessException(
                    f"Insufficient available stock for product {item.product_id}"
                )
            stock_before = inv.stock
            inv.stock = max(stock_before - qty, 0)
            inv.available = max(inv.stock - inv.reserved, 0)
            if actor_id is not None:
                inv.updated_by = actor_id
            self.db.add(
                InventoryHistory(
                    inventory_id=inv.id,
                    product_id=inv.product_id,
                    adjustment_type=InventoryAdjustmentType.SALE,
                    quantity_delta=-qty,
                    quantity_before=stock_before,
                    quantity_after=inv.stock,
                    reason="POS sale",
                    reference=order.order_number,
                    reference_type="order",
                    reference_id=order.id,
                    created_by=actor_id,
                    updated_by=actor_id,
                )
            )
        self.db.flush()

    def release_reservation(
        self,
        order: Order,
        *,
        actor_id: uuid.UUID | None = None,
        reason: str = "Payment failed release",
    ) -> None:
        for item in order.items or []:
            if item.product_id is None:
                continue
            self.reservations.release(
                item.product_id,
                item.quantity,
                reference=order.order_number,
                reference_type="order",
                reference_id=order.id,
                actor_id=actor_id,
            )
        self.db.flush()

    def restock_return(
        self,
        order: Order,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        """Full refund restock — stock += qty, available recalculated, history RETURN."""
        for item in order.items or []:
            if item.product_id is None:
                continue
            inv = self.inventory.get_by_product_id(item.product_id)
            if inv is None:
                raise NotFoundException(
                    f"Inventory not found for product {item.product_id}"
                )
            qty = int(item.quantity)
            stock_before = inv.stock
            inv.stock = stock_before + qty
            inv.available = max(inv.stock - inv.reserved, 0)
            if actor_id is not None:
                inv.updated_by = actor_id
            self.db.add(
                InventoryHistory(
                    inventory_id=inv.id,
                    product_id=inv.product_id,
                    adjustment_type=InventoryAdjustmentType.RETURN,
                    quantity_delta=qty,
                    quantity_before=stock_before,
                    quantity_after=inv.stock,
                    reason="Full refund restock",
                    reference=order.order_number,
                    reference_type="return",
                    reference_id=order.id,
                    created_by=actor_id,
                    updated_by=actor_id,
                )
            )
        self.db.flush()
