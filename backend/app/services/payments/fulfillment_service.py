"""Shared payment fulfillment — mark paid, commit inventory, clear cart, notify."""

from __future__ import annotations

import json
import uuid
from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.enums import EmailTemplateKey, OrderStatus, PaymentStatus
from app.models.order.order import Order
from app.models.order.order_status_history import OrderStatusHistory
from app.models.order.order_timeline import OrderTimeline
from app.models.order.payment import Payment
from app.repositories.customer.cart_repository import CartRepository
from app.repositories.customer.customer_repository import CustomerRepository
from app.repositories.customer.order_repository import (
    OrderRepository,
    OrderStatusHistoryRepository,
    OrderTimelineRepository,
)
from app.repositories.payments import PaymentRepository
from app.services.base import BaseService
from app.services.customer.order_service import format_daily_number
from app.services.gst_service import GSTService
from app.services.payments.inventory_commit_service import InventoryCommitService
from app.utils.helpers import apply_soft_delete, utc_now


class PaymentFulfillmentService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.payments = PaymentRepository(db)
        self.orders = OrderRepository(db)
        self.status_history = OrderStatusHistoryRepository(db)
        self.timelines = OrderTimelineRepository(db)
        self.carts = CartRepository(db)
        self.customers = CustomerRepository(db)
        self.inventory_commit = InventoryCommitService(db)
        self.gst = GSTService()

    def is_captured(self, payment: Payment) -> bool:
        return payment.status in {
            PaymentStatus.CAPTURED,
            PaymentStatus.PAID,
            PaymentStatus.REFUNDED,
            PaymentStatus.PARTIALLY_REFUNDED,
        }

    def fulfill(
        self,
        payment: Payment,
        *,
        provider_payment_id: str | None = None,
        provider_signature: str | None = None,
        gateway_response: dict | str | None = None,
        actor_id: uuid.UUID | None = None,
        commit: bool = True,
    ) -> tuple[Order, Payment, dict[str, Decimal]]:
        """Idempotent capture path used by verify + webhook."""
        order = payment.order
        if order is None:
            order = self.orders.get_by_id(payment.order_id)
        assert order is not None

        if self.is_captured(payment):
            gst_meta = self._gst_meta(order)
            return order, payment, gst_meta

        if provider_payment_id:
            payment.provider_payment_id = provider_payment_id
        if provider_signature:
            payment.provider_signature = provider_signature
        if gateway_response is not None:
            payment.gateway_response = (
                gateway_response
                if isinstance(gateway_response, str)
                else json.dumps(gateway_response)
            )

        payment.status = PaymentStatus.CAPTURED
        payment.paid_at = utc_now()
        payment.updated_by = actor_id

        order.payment_status = PaymentStatus.CAPTURED
        if order.status == OrderStatus.PENDING:
            order.status = OrderStatus.CONFIRMED
        order.updated_by = actor_id

        if not order.invoice_number:
            today = date.today()
            inv_seq = self.orders.next_daily_sequence(
                "INV", Order.invoice_number, today
            )
            order.invoice_number = format_daily_number("INV", today, inv_seq)

        sales_channel = getattr(order, "sales_channel", None)
        channel_value = getattr(sales_channel, "value", sales_channel)
        if channel_value in {"pos", "quick"}:
            if channel_value == "pos":
                self.inventory_commit.commit_pos_sale(order, actor_id=actor_id)
        else:
            self.inventory_commit.commit_sale(order, actor_id=actor_id)
            self._clear_cart(order.customer_id, actor_id=actor_id)

        self.status_history.add(
            OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.CONFIRMED,
                label="Payment captured",
                note="Payment confirmed via Razorpay",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="payment_captured",
                notes="Payment captured",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="confirmed",
                notes="Order confirmed after payment",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )

        if sales_channel not in ['pos', 'quick']:
            customer = self.customers.get_by_id(order.customer_id)
            if customer is not None:
                customer.total_orders = int(customer.total_orders or 0) + 1
                customer.lifetime_spend = (
                    Decimal(str(customer.lifetime_spend or 0)) + Decimal(str(order.total))
                ).quantize(Decimal("0.01"))
                customer.updated_by = actor_id

        gst_meta = self._gst_meta(order)
        self._notify_confirmation(order, gst_meta, actor_id=actor_id)

        if commit:
            self.db.commit()
            refreshed = self.orders.get_by_id(order.id)
            payment_ref = self.payments.get_by_id(payment.id)
            assert refreshed is not None and payment_ref is not None
            return refreshed, payment_ref, gst_meta

        self.db.flush()
        return order, payment, gst_meta

    def mark_failed(
        self,
        payment: Payment,
        *,
        failure_reason: str | None = None,
        gateway_response: dict | str | None = None,
        actor_id: uuid.UUID | None = None,
        cancel_order: bool = True,
        commit: bool = True,
    ) -> tuple[Order, Payment]:
        order = payment.order or self.orders.get_by_id(payment.order_id)
        assert order is not None

        if self.is_captured(payment):
            return order, payment

        if payment.status == PaymentStatus.FAILED and order.status == OrderStatus.CANCELLED:
            return order, payment

        payment.status = PaymentStatus.FAILED
        payment.failure_reason = failure_reason
        if gateway_response is not None:
            payment.gateway_response = (
                gateway_response
                if isinstance(gateway_response, str)
                else json.dumps(gateway_response)
            )
        payment.updated_by = actor_id

        order.payment_status = PaymentStatus.FAILED
        if cancel_order and order.status == OrderStatus.PENDING:
            self.inventory_commit.release_reservation(order, actor_id=actor_id)
            order.status = OrderStatus.CANCELLED
            self.status_history.add(
                OrderStatusHistory(
                    order_id=order.id,
                    status=OrderStatus.CANCELLED,
                    label="Payment failed",
                    note=failure_reason or "Payment failed",
                    created_by=actor_id,
                    updated_by=actor_id,
                )
            )
            self.timelines.add(
                OrderTimeline(
                    order_id=order.id,
                    event="payment_failed",
                    notes=failure_reason or "Payment failed",
                    created_by=actor_id,
                    updated_by=actor_id,
                )
            )
        # Do NOT clear cart — customer can retry checkout

        if commit:
            self.db.commit()
            refreshed = self.orders.get_by_id(order.id)
            payment_ref = self.payments.get_by_id(payment.id)
            assert refreshed is not None and payment_ref is not None
            return refreshed, payment_ref

        self.db.flush()
        return order, payment

    def _clear_cart(
        self, customer_id: uuid.UUID, *, actor_id: uuid.UUID | None
    ) -> None:
        cart = self.carts.get_by_customer_id(customer_id)
        if cart is None:
            return
        for item in cart.items or []:
            if item.is_deleted:
                continue
            apply_soft_delete(item)
            if actor_id is not None:
                item.updated_by = actor_id
        self.db.flush()

    def _gst_meta(self, order: Order) -> dict[str, Decimal]:
        taxable = (
            Decimal(str(order.subtotal))
            - Decimal(str(order.discount_amount or 0))
            + Decimal(str(order.shipping_amount or 0))
        ).quantize(Decimal("0.01"))
        return self.gst.calculate(taxable)

    def _notify_confirmation(
        self,
        order: Order,
        gst_meta: dict[str, Decimal],
        *,
        actor_id: uuid.UUID | None,
    ) -> None:
        from app.services.notifications.notification_service import NotificationService
        from app.services.notifications.template_service import TemplateService

        TemplateService(self.db).render(
            EmailTemplateKey.ORDER_CONFIRMATION,
            {
                "order_number": order.order_number,
                "invoice_number": order.invoice_number or "",
                "total": str(order.total),
                "currency": order.currency,
                "gst_amount": str(gst_meta.get("gst_amount", "")),
            },
        )
        NotificationService(self.db).notify_new_order(
            order_id=order.id,
            order_number=order.order_number,
            user_id=actor_id,
            commit=False,
        )
