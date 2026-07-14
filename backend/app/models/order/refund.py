"""Refund model."""

from __future__ import annotations

import uuid
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, Index, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import PaymentStatus

if TYPE_CHECKING:
    from app.models.order.order import Order
    from app.models.order.payment import Payment


class Refund(BaseModel):
    """Refund against a captured payment."""

    __tablename__ = "refunds"
    __table_args__ = (
        UniqueConstraint("provider_refund_id", name="uq_refunds_provider_refund_id"),
        Index("idx_refunds_payment_id", "payment_id"),
        Index("idx_refunds_order_id", "order_id"),
        Index("idx_refunds_status", "status"),
    )

    payment_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("payments.id", ondelete="CASCADE"), nullable=False
    )
    order_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False
    )
    provider_refund_id: Mapped[str | None] = mapped_column(String(150), nullable=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    status: Mapped[PaymentStatus] = mapped_column(
        Enum(
            PaymentStatus,
            name="refund_status",
            values_callable=lambda x: [e.value for e in x],
            native_enum=False,
            length=32,
        ),
        nullable=False,
        default=PaymentStatus.PENDING,
    )
    reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    gateway_response: Mapped[str | None] = mapped_column(Text, nullable=True)

    payment: Mapped[Payment] = relationship(back_populates="refunds")
    order: Mapped[Order] = relationship(back_populates="refunds")
