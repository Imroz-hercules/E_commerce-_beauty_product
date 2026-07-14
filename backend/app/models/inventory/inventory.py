"""Inventory stock level model."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel

if TYPE_CHECKING:
    from app.models.catalog.product import Product
    from app.models.inventory.inventory_history import InventoryHistory


class Inventory(BaseModel):
    """Current stock snapshot per product (1:1)."""

    __tablename__ = "inventory"
    __table_args__ = (
        UniqueConstraint("product_id", name="uq_inventory_product_id"),
        Index("idx_inventory_product_id", "product_id"),
        Index("idx_inventory_stock", "stock"),
    )

    product_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )
    stock: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    reserved: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    available: Mapped[int] = mapped_column(Integer, default=0, server_default="0", nullable=False)
    low_stock_threshold: Mapped[int] = mapped_column(
        Integer, default=10, server_default="10", nullable=False
    )

    product: Mapped[Product] = relationship(back_populates="inventory")
    history: Mapped[list[InventoryHistory]] = relationship(back_populates="inventory")
