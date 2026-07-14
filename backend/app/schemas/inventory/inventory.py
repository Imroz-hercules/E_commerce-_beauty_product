"""Inventory schemas."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field, model_validator

from app.models.enums import InventoryAdjustmentType, InventoryReferenceType


class InventoryResponse(BaseModel):
    id: UUID
    product_id: UUID
    stock: int
    reserved: int
    available: int
    low_stock_threshold: int
    updated_at: datetime | None = None
    product_name: str | None = None
    sku: str | None = None

    model_config = {"from_attributes": True}


class InventoryHistoryResponse(BaseModel):
    id: UUID
    inventory_id: UUID
    product_id: UUID
    adjustment_type: InventoryAdjustmentType
    quantity_delta: int
    quantity_before: int
    quantity_after: int
    reason: str | None = None
    reference: str | None = None
    reference_type: str | None = None
    reference_id: UUID | None = None
    notes: str | None = None
    created_at: datetime
    created_by: UUID | None = None
    product_name: str | None = None
    sku: str | None = None

    model_config = {"from_attributes": True}


class InventoryAdjustRequest(BaseModel):
    """Adjust stock via delta or absolute new_stock."""

    product_id: UUID | None = None
    adjustment_type: InventoryAdjustmentType = InventoryAdjustmentType.ADJUSTMENT
    quantity_delta: int | None = None
    new_stock: int | None = None
    reason: str | None = None
    note: str | None = None
    reference_type: InventoryReferenceType = InventoryReferenceType.MANUAL
    reference: str | None = None

    @model_validator(mode="after")
    def require_delta_or_stock(self) -> InventoryAdjustRequest:
        if self.quantity_delta is None and self.new_stock is None:
            raise ValueError("Provide quantity_delta or new_stock")
        if self.quantity_delta is not None and self.new_stock is not None:
            raise ValueError("Provide only one of quantity_delta or new_stock")
        if self.new_stock is not None and self.new_stock < 0:
            raise ValueError("new_stock cannot be negative")
        return self


class InventoryListParams(BaseModel):
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)


class InventoryHistoryParams(BaseModel):
    product_id: UUID | None = None
    type: InventoryAdjustmentType | None = None
    page: int = Field(1, ge=1)
    page_size: int = Field(20, ge=1, le=100)
