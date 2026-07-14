"""Payment / refund / webhook repositories."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order.payment import Payment
from app.models.order.refund import Refund
from app.models.order.webhook_event import WebhookEvent
from app.repositories.base import BaseRepository


class PaymentRepository(BaseRepository[Payment]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Payment)

    def get_by_id(self, payment_id: uuid.UUID) -> Payment | None:
        statement = (
            select(Payment)
            .where(Payment.id == payment_id, Payment.is_deleted.is_(False))
            .options(selectinload(Payment.order))
        )
        return self.db.scalars(statement).first()

    def get_by_provider_order_id(self, provider_order_id: str) -> Payment | None:
        statement = (
            select(Payment)
            .where(
                Payment.provider_order_id == provider_order_id,
                Payment.is_deleted.is_(False),
            )
            .options(selectinload(Payment.order))
            .order_by(Payment.created_at.desc())
        )
        return self.db.scalars(statement).first()

    def get_by_provider_payment_id(self, provider_payment_id: str) -> Payment | None:
        statement = (
            select(Payment)
            .where(
                Payment.provider_payment_id == provider_payment_id,
                Payment.is_deleted.is_(False),
            )
            .options(selectinload(Payment.order))
        )
        return self.db.scalars(statement).first()

    def get_by_idempotency_key(self, key: str) -> Payment | None:
        statement = select(Payment).where(
            Payment.idempotency_key == key,
            Payment.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()


class RefundRepository(BaseRepository[Refund]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Refund)


class WebhookEventRepository(BaseRepository[WebhookEvent]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, WebhookEvent)

    def get_by_event_id(self, event_id: str) -> WebhookEvent | None:
        statement = select(WebhookEvent).where(WebhookEvent.event_id == event_id)
        return self.db.scalars(statement).first()
