"""Order status timeline."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import OrderStatus

if TYPE_CHECKING:
    from app.models.order.order import Order


class OrderStatusHistory(BaseModel):
    """Append-only order status transitions."""

    __tablename__ = "order_status_history"
    __table_args__ = (
        Index("idx_order_status_history_order_id", "order_id"),
        Index("idx_order_status_history_status", "status"),
        Index("idx_order_status_history_created_at", "created_at"),
    )

    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    status: Mapped[OrderStatus] = mapped_column(
        Enum(
            OrderStatus,
            name="order_status",
            values_callable=lambda x: [e.value for e in x],
            native_enum=False,
            length=32,
        ),
        nullable=False,
    )
    label: Mapped[str] = mapped_column(String(150), nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)

    order: Mapped[Order] = relationship(back_populates="status_history")
