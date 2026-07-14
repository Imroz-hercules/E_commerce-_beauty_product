"""Webhook event idempotency store."""

from __future__ import annotations

from sqlalchemy import Boolean, Index, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel


class WebhookEvent(BaseModel):
    """Processed (or received) payment provider webhook events."""

    __tablename__ = "webhook_events"
    __table_args__ = (
        UniqueConstraint("event_id", name="uq_webhook_events_event_id"),
        Index("idx_webhook_events_provider", "provider"),
        Index("idx_webhook_events_event_type", "event_type"),
        Index("idx_webhook_events_processed", "processed"),
    )

    provider: Mapped[str] = mapped_column(String(50), nullable=False, default="razorpay")
    event_id: Mapped[str] = mapped_column(String(150), nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)
    payload: Mapped[str] = mapped_column(Text, nullable=False)
    processed: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, server_default="false"
    )
