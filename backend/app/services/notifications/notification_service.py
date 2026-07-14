"""In-app notification service (DB rows only — no SMTP)."""

from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy.orm import Session

from app.models.enums import NotificationType
from app.models.system.notification import Notification
from app.repositories.notifications.notification_repository import NotificationRepository
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.notifications.notification import NotificationResponse
from app.services.base import BaseService


class NotificationService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.repo = NotificationRepository(db)

    def _create(
        self,
        *,
        type_: NotificationType,
        title: str,
        body: str,
        user_id: uuid.UUID | None = None,
        reference_type: str | None = None,
        reference_id: uuid.UUID | None = None,
        payload: dict[str, Any] | None = None,
        commit: bool = True,
    ) -> Notification:
        row = Notification(
            type=type_,
            title=title,
            body=body,
            user_id=user_id,
            reference_type=reference_type,
            reference_id=reference_id,
            payload_json=payload,
        )
        self.repo.add(row)
        if commit:
            self.db.commit()
            self.db.refresh(row)
        else:
            self.db.flush()
        return row

    def notify_new_order(
        self,
        *,
        order_id: uuid.UUID,
        order_number: str,
        user_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> Notification:
        return self._create(
            type_=NotificationType.NEW_ORDER,
            title="New order",
            body=f"Order {order_number} was placed.",
            user_id=user_id,
            reference_type="order",
            reference_id=order_id,
            payload={"order_number": order_number},
            commit=commit,
        )

    def notify_order_cancelled(
        self,
        *,
        order_id: uuid.UUID,
        order_number: str,
        user_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> Notification:
        return self._create(
            type_=NotificationType.ORDER_CANCELLED,
            title="Order cancelled",
            body=f"Order {order_number} was cancelled.",
            user_id=user_id,
            reference_type="order",
            reference_id=order_id,
            payload={"order_number": order_number},
            commit=commit,
        )

    def notify_low_stock(
        self,
        *,
        product_id: uuid.UUID,
        available: int,
        threshold: int,
        user_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> Notification:
        return self._create(
            type_=NotificationType.LOW_STOCK,
            title="Low stock",
            body=f"Product {product_id} available={available} (threshold={threshold}).",
            user_id=user_id,
            reference_type="product",
            reference_id=product_id,
            payload={"available": available, "threshold": threshold},
            commit=commit,
        )

    def notify_coupon_expired(
        self,
        *,
        coupon_id: uuid.UUID,
        code: str,
        user_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> Notification:
        return self._create(
            type_=NotificationType.COUPON_EXPIRED,
            title="Coupon expired",
            body=f"Coupon {code} has expired.",
            user_id=user_id,
            reference_type="coupon",
            reference_id=coupon_id,
            payload={"code": code},
            commit=commit,
        )

    def notify_customer_registered(
        self,
        *,
        customer_id: uuid.UUID,
        email: str,
        user_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> Notification:
        return self._create(
            type_=NotificationType.CUSTOMER_REGISTERED,
            title="Customer registered",
            body=f"New customer {email} registered.",
            user_id=user_id,
            reference_type="customer",
            reference_id=customer_id,
            payload={"email": email},
            commit=commit,
        )

    def list_for_user(
        self,
        user_id: uuid.UUID,
        *,
        page: int = 1,
        page_size: int = 20,
        unread_only: bool = False,
    ) -> tuple[list[NotificationResponse], PaginationMeta]:
        rows, total = self.repo.list_for_user(
            user_id, page=page, page_size=page_size, unread_only=unread_only
        )
        return (
            [NotificationResponse.model_validate(r) for r in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def mark_read(
        self, user_id: uuid.UUID, notification_id: uuid.UUID
    ) -> NotificationResponse:
        from app.exceptions.base import NotFoundException

        row = self.repo.get_owned(notification_id, user_id)
        if row is None:
            raise NotFoundException("Notification not found")
        row.is_read = True
        self.db.commit()
        self.db.refresh(row)
        return NotificationResponse.model_validate(row)

    def unread_count(self, user_id: uuid.UUID) -> int:
        return self.repo.unread_count(user_id)
