"""Inventory adjustment history."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import InventoryAdjustmentType

if TYPE_CHECKING:
    from app.models.inventory.inventory import Inventory


class InventoryHistory(BaseModel):
    """Stock movement / adjustment ledger."""

    __tablename__ = "inventory_history"
    __table_args__ = (
        Index("idx_inventory_history_inventory_id", "inventory_id"),
        Index("idx_inventory_history_product_id", "product_id"),
        Index("idx_inventory_history_created_at", "created_at"),
        Index("idx_inventory_history_reference_type", "reference_type"),
    )

    inventory_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("inventory.id", ondelete="CASCADE"), nullable=False
    )
    product_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    adjustment_type: Mapped[InventoryAdjustmentType] = mapped_column(
        Enum(
            InventoryAdjustmentType,
            name="inventory_adjustment_type",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )
    quantity_delta: Mapped[int] = mapped_column(Integer, nullable=False)
    quantity_before: Mapped[int] = mapped_column(Integer, nullable=False)
    quantity_after: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    reference: Mapped[str | None] = mapped_column(String(100), nullable=True)
    reference_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    reference_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    inventory: Mapped[Inventory] = relationship(back_populates="history")
