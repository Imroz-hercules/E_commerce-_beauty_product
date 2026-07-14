"""Inventory operations service."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException, ValidationException
from app.models.catalog.product import Product
from app.models.inventory.inventory import Inventory
from app.models.inventory.inventory_history import InventoryHistory
from app.repositories.inventory.inventory_ops_repository import (
    InventoryHistoryRepository,
    InventoryOpsRepository,
)
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.inventory.inventory import (
    InventoryAdjustRequest,
    InventoryHistoryParams,
    InventoryHistoryResponse,
    InventoryListParams,
    InventoryResponse,
)
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.inventory.inventory_validator import InventoryValidator


class InventoryService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.inventory = InventoryOpsRepository(db)
        self.history = InventoryHistoryRepository(db)
        self.validator = InventoryValidator(db)

    def list_inventory(
        self, params: InventoryListParams
    ) -> tuple[list[InventoryResponse], PaginationMeta]:
        rows, total = self.inventory.list_paginated(
            page=params.page, page_size=params.page_size
        )
        return (
            [self._to_inventory_response(r) for r in rows],
            build_pagination(page=params.page, page_size=params.page_size, total=total),
        )

    def low_stock(self) -> list[InventoryResponse]:
        return [self._to_inventory_response(r) for r in self.inventory.list_low_stock()]

    def out_of_stock(self) -> list[InventoryResponse]:
        return [self._to_inventory_response(r) for r in self.inventory.list_out_of_stock()]

    def get_by_product(self, product_id: uuid.UUID) -> InventoryResponse:
        inv = self.validator.get_inventory(product_id)
        return self._to_inventory_response(inv)

    def list_history(
        self, params: InventoryHistoryParams
    ) -> tuple[list[InventoryHistoryResponse], PaginationMeta]:
        rows, total = self.history.list_filtered(
            product_id=params.product_id,
            adjustment_type=params.type,
            page=params.page,
            page_size=params.page_size,
        )
        names = self._product_labels({r.product_id for r in rows})
        return (
            [self._to_history_response(r, names) for r in rows],
            build_pagination(page=params.page, page_size=params.page_size, total=total),
        )

    def adjust(
        self,
        product_id: uuid.UUID,
        payload: InventoryAdjustRequest,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> InventoryResponse:
        inv, delta, new_stock = self.validator.validate_adjust(product_id, payload)
        before = inv.stock
        inv.stock = new_stock
        inv.available = max(inv.stock - inv.reserved, 0)
        if actor_id is not None:
            inv.updated_by = actor_id

        entry = InventoryHistory(
            inventory_id=inv.id,
            product_id=inv.product_id,
            adjustment_type=payload.adjustment_type,
            quantity_delta=delta,
            quantity_before=before,
            quantity_after=new_stock,
            reason=payload.reason,
            notes=payload.note,
            reference=payload.reference,
            reference_type=payload.reference_type.value,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.db.add(entry)
        self.db.flush()

        if inv.available <= inv.low_stock_threshold:
            self._notify_low_stock(inv, actor_id=actor_id)

        self.db.commit()
        self.db.refresh(inv)
        return self._to_inventory_response(inv)

    def delete(
        self,
        product_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        inv = self.inventory.get_by_product_id(product_id)
        if inv is None:
            raise NotFoundException("Inventory record not found")
        if inv.reserved > 0:
            raise ValidationException(
                "Cannot delete inventory while units are reserved on open carts/orders"
            )
        apply_soft_delete(inv)
        if actor_id is not None:
            inv.updated_by = actor_id
        self.db.commit()

    def delete_many(
        self,
        product_ids: list[uuid.UUID],
        *,
        actor_id: uuid.UUID | None = None,
    ) -> int:
        deleted = 0
        for product_id in product_ids:
            inv = self.inventory.get_by_product_id(product_id)
            if inv is None:
                continue
            if inv.reserved > 0:
                raise ValidationException(
                    f"Cannot delete inventory for product {product_id}: reserved stock exists"
                )
            apply_soft_delete(inv)
            if actor_id is not None:
                inv.updated_by = actor_id
            deleted += 1
        self.db.commit()
        return deleted

    def delete_history(
        self,
        history_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        entry = self.history.get_active(history_id)
        if entry is None:
            raise NotFoundException("Stock history record not found")
        apply_soft_delete(entry)
        if actor_id is not None:
            entry.updated_by = actor_id
        self.db.commit()

    def delete_history_many(
        self,
        history_ids: list[uuid.UUID],
        *,
        actor_id: uuid.UUID | None = None,
    ) -> int:
        deleted = 0
        for history_id in history_ids:
            entry = self.history.get_active(history_id)
            if entry is None:
                continue
            apply_soft_delete(entry)
            if actor_id is not None:
                entry.updated_by = actor_id
            deleted += 1
        self.db.commit()
        return deleted

    def _to_inventory_response(self, inv: Inventory) -> InventoryResponse:
        response = InventoryResponse.model_validate(inv)
        product = getattr(inv, "product", None)
        if product is not None:
            response.product_name = product.name
            response.sku = product.sku
        else:
            labels = self._product_labels({inv.product_id})
            name, sku = labels.get(inv.product_id, (None, None))
            response.product_name = name
            response.sku = sku
        return response

    def _to_history_response(
        self,
        entry: InventoryHistory,
        labels: dict[uuid.UUID, tuple[str | None, str | None]],
    ) -> InventoryHistoryResponse:
        response = InventoryHistoryResponse.model_validate(entry)
        name, sku = labels.get(entry.product_id, (None, None))
        response.product_name = name
        response.sku = sku
        return response

    def _product_labels(
        self, product_ids: set[uuid.UUID]
    ) -> dict[uuid.UUID, tuple[str | None, str | None]]:
        if not product_ids:
            return {}
        rows = self.db.scalars(select(Product).where(Product.id.in_(product_ids))).all()
        return {row.id: (row.name, row.sku) for row in rows}

    def _notify_low_stock(self, inv, *, actor_id: uuid.UUID | None) -> None:
        # Lazy import to avoid cycles
        from app.services.notifications.notification_service import NotificationService

        NotificationService(self.db).notify_low_stock(
            product_id=inv.product_id,
            available=inv.available,
            threshold=inv.low_stock_threshold,
            user_id=actor_id,
            commit=False,
        )
