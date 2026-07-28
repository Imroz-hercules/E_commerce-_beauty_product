"""Sales return models for product and quick payment refunds."""

from __future__ import annotations

import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, Index, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import SalesReturnStatus

if TYPE_CHECKING:
    from app.models.order.order import Order
    from app.models.order.order_item import OrderItem
    from app.models.order.refund import Refund


class SalesReturn(BaseModel):
    """Sales return header for product or quick payment refunds."""

    __tablename__ = "sales_returns"
    __table_args__ = (
        Index("idx_sales_returns_order_id", "order_id"),
        Index("idx_sales_returns_status", "status"),
        Index("idx_sales_returns_created_at", "created_at"),
    )

    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[SalesReturnStatus] = mapped_column(
        Enum(
            SalesReturnStatus,
            name="sales_return_status",
            values_callable=lambda x: [e.value for e in x],
            native_enum=False,
            length=32,
        ),
        nullable=False,
        default=SalesReturnStatus.PENDING,
    )
    refund_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid, ForeignKey("refunds.id", ondelete="SET NULL"), nullable=True
    )
    refund_method: Mapped[str | None] = mapped_column(String(32), nullable=True)

    order: Mapped[Order] = relationship(foreign_keys=[order_id])
    refund: Mapped[Refund | None] = relationship(foreign_keys=[refund_id])
    items: Mapped[list[SalesReturnItem]] = relationship(
        back_populates="sales_return", cascade="all, delete-orphan"
    )


class SalesReturnItem(BaseModel):
    """Line item in a sales return."""

    __tablename__ = "sales_return_items"
    __table_args__ = (
        Index("idx_sales_return_items_sales_return_id", "sales_return_id"),
        Index("idx_sales_return_items_order_item_id", "order_item_id"),
    )

    sales_return_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("sales_returns.id", ondelete="CASCADE"), nullable=False
    )
    order_item_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("order_items.id", ondelete="CASCADE"), nullable=False
    )
    quantity: Mapped[int] = mapped_column(Numeric(10, 0), nullable=False)
    line_total: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    tax_reversed: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), default=Decimal("0"), server_default="0", nullable=False
    )

    sales_return: Mapped[SalesReturn] = relationship(back_populates="items")
    order_item: Mapped[OrderItem] = relationship()
