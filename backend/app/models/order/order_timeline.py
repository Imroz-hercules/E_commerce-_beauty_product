"""Order timeline / audit events."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel

if TYPE_CHECKING:
    from app.models.order.order import Order


class OrderTimeline(BaseModel):
    """Append-only order lifecycle events (created, cancelled, payment_pending, …).

    Actor user id is stored in AuditMixin.created_by.
    """

    __tablename__ = "order_timelines"
    __table_args__ = (
        Index("idx_order_timelines_order_id", "order_id"),
        Index("idx_order_timelines_created_at", "created_at"),
        Index("idx_order_timelines_event", "event"),
    )

    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    event: Mapped[str] = mapped_column(String(100), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    order: Mapped[Order] = relationship(back_populates="timeline_events")
