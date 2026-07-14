"""Order placement, cancel, timeline, invoice."""

from __future__ import annotations

import json
import uuid
from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import BusinessException
from app.models.customer.customer import Customer
from app.models.enums import OrderStatus, PaymentStatus
from app.models.order.order import Order
from app.models.order.order_item import OrderItem
from app.models.order.order_status_history import OrderStatusHistory
from app.models.order.order_timeline import OrderTimeline
from app.repositories.customer.cart_repository import CartRepository
from app.repositories.customer.customer_repository import CustomerRepository
from app.repositories.customer.order_repository import (
    OrderRepository,
    OrderStatusHistoryRepository,
    OrderTimelineRepository,
)
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.customer.order import (
    InvoiceResponse,
    OrderCreate,
    OrderItemResponse,
    OrderResponse,
    OrderTimelineResponse,
    TimelineEntryResponse,
)
from app.services.base import BaseService
from app.services.customer.address_service import AddressService
from app.services.customer.cart_service import CartService
from app.services.customer.inventory_reservation_service import InventoryReservationService
from app.utils.helpers import apply_soft_delete
from app.validators.customer.address_validator import AddressValidator
from app.validators.customer.cart_validator import CartValidator
from app.validators.customer.order_validator import OrderValidator


def format_daily_number(prefix: str, day: date, sequence: int) -> str:
    """Format ORD-/INV-YYYYMMDD-000001 style numbers."""
    return f"{prefix}-{day.strftime('%Y%m%d')}-{sequence:06d}"


class OrderService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.orders = OrderRepository(db)
        self.status_history = OrderStatusHistoryRepository(db)
        self.timelines = OrderTimelineRepository(db)
        self.carts = CartRepository(db)
        self.customers = CustomerRepository(db)
        self.cart_service = CartService(db)
        self.address_service = AddressService(db)
        self.address_validator = AddressValidator(db)
        self.cart_validator = CartValidator(db)
        self.order_validator = OrderValidator(db)
        self.reservations = InventoryReservationService(db)

    def list_orders(
        self, customer: Customer, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[OrderResponse], PaginationMeta]:
        rows, total = self.orders.list_for_customer(
            customer.id, page=page, page_size=page_size
        )
        return (
            [self._to_response(o) for o in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def get_order(self, customer: Customer, order_id: uuid.UUID) -> OrderResponse:
        order = self.order_validator.get_owned(order_id, customer)
        return self._to_response(order)

    def create_order(
        self,
        customer: Customer,
        payload: OrderCreate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> OrderResponse:
        cart = self.carts.get_by_customer_id(customer.id)
        if cart is None:
            raise BusinessException("Cart is empty")
        summary = self.cart_service.build_summary(cart)
        if summary.item_count < 1:
            raise BusinessException("Cart is empty")
        if summary.validation_messages:
            raise BusinessException(
                "Cart has validation issues",
                errors=summary.validation_messages,
            )

        shipping_address = self.address_validator.get_owned(
            payload.shipping_address_id, customer
        )
        billing_address = shipping_address
        if payload.billing_address_id is not None:
            billing_address = self.address_validator.get_owned(
                payload.billing_address_id, customer
            )

        # Re-validate stock for each line
        active_items = [i for i in (cart.items or []) if not i.is_deleted]
        for item in active_items:
            self.cart_validator.validate_stock(item.product_id, item.quantity)

        today = date.today()
        order_seq = self.orders.next_daily_sequence(
            "ORD", Order.order_number, today
        )
        invoice_seq = self.orders.next_daily_sequence(
            "INV", Order.invoice_number, today
        )
        order_number = format_daily_number("ORD", today, order_seq)
        invoice_number = format_daily_number("INV", today, invoice_seq)

        order = Order(
            order_number=order_number,
            invoice_number=invoice_number,
            customer_id=customer.id,
            status=OrderStatus.PENDING,
            payment_status=PaymentStatus.PENDING,
            subtotal=summary.subtotal,
            shipping_amount=summary.shipping,
            tax_amount=summary.gst,
            discount_amount=summary.discount,
            total=summary.grand_total,
            currency=summary.currency or settings.default_currency,
            coupon_code=payload.coupon_code,
            shipping_address_snapshot=json.dumps(
                AddressService.to_snapshot(shipping_address)
            ),
            billing_address_snapshot=json.dumps(
                AddressService.to_snapshot(billing_address)
            ),
            notes=payload.notes,
            item_count=summary.item_count,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.orders.add(order)

        for item in active_items:
            product = item.product
            name = product.name if product else "Product"
            sku = product.sku if product else "UNKNOWN"
            thumb = product.thumbnail_url if product else None
            line_total = (item.unit_price * item.quantity).quantize(Decimal("0.01"))
            order_item = OrderItem(
                order_id=order.id,
                product_id=item.product_id,
                product_name=name,
                sku=sku,
                thumbnail_url=thumb,
                quantity=item.quantity,
                unit_price=item.unit_price,
                line_total=line_total,
                created_by=actor_id,
                updated_by=actor_id,
            )
            self.db.add(order_item)
            self.reservations.reserve(
                item.product_id,
                item.quantity,
                reference=order_number,
                reference_type="order",
                reference_id=order.id,
                actor_id=actor_id,
            )
            apply_soft_delete(item)
            if actor_id is not None:
                item.updated_by = actor_id

        self.status_history.add(
            OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.PENDING,
                label="Order placed",
                note="Order created from cart",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="created",
                notes="Order created",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="payment_pending",
                notes="Awaiting payment",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )

        customer.total_orders = int(customer.total_orders or 0) + 1
        customer.updated_by = actor_id

        from app.services.notifications.notification_service import NotificationService

        NotificationService(self.db).notify_new_order(
            order_id=order.id,
            order_number=order_number,
            user_id=actor_id,
            commit=False,
        )

        self.db.commit()
        created = self.orders.get_by_id(order.id, customer_id=customer.id)
        assert created is not None
        return self._to_response(created)

    def cancel(
        self,
        customer: Customer,
        order_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> OrderResponse:
        order = self.order_validator.get_owned(order_id, customer)
        self.order_validator.validate_cancel(order)

        for item in order.items or []:
            if item.product_id is None:
                continue
            self.reservations.release(
                item.product_id,
                item.quantity,
                reference=order.order_number,
                reference_type="order",
                reference_id=order.id,
                actor_id=actor_id,
            )

        order.status = OrderStatus.CANCELLED
        order.updated_by = actor_id
        self.status_history.add(
            OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.CANCELLED,
                label="Order cancelled",
                note="Cancelled by customer",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="cancelled",
                notes="Order cancelled by customer",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )

        from app.services.notifications.notification_service import NotificationService

        NotificationService(self.db).notify_order_cancelled(
            order_id=order.id,
            order_number=order.order_number,
            user_id=actor_id,
            commit=False,
        )

        self.db.commit()
        refreshed = self.orders.get_by_id(order.id, customer_id=customer.id)
        assert refreshed is not None
        return self._to_response(refreshed)

    def timeline(
        self, customer: Customer, order_id: uuid.UUID
    ) -> OrderTimelineResponse:
        order = self.order_validator.get_owned(order_id, customer)
        events: list[TimelineEntryResponse] = []

        for hist in order.status_history or []:
            events.append(
                TimelineEntryResponse(
                    source="status_history",
                    event="status_changed",
                    status=hist.status.value,
                    label=hist.label,
                    notes=hist.note,
                    created_by=hist.created_by,
                    created_at=hist.created_at,
                )
            )
        for tl in order.timeline_events or []:
            if tl.is_deleted:
                continue
            events.append(
                TimelineEntryResponse(
                    source="timeline",
                    event=tl.event,
                    notes=tl.notes,
                    created_by=tl.created_by,
                    created_at=tl.created_at,
                )
            )
        events.sort(key=lambda e: e.created_at)
        return OrderTimelineResponse(order_id=order.id, events=events)

    def invoice(self, customer: Customer, order_id: uuid.UUID) -> InvoiceResponse:
        order = self.order_validator.get_owned(order_id, customer)
        shipping = None
        billing = None
        if order.shipping_address_snapshot:
            try:
                shipping = json.loads(order.shipping_address_snapshot)
            except json.JSONDecodeError:
                shipping = {"raw": order.shipping_address_snapshot}
        if order.billing_address_snapshot:
            try:
                billing = json.loads(order.billing_address_snapshot)
            except json.JSONDecodeError:
                billing = {"raw": order.billing_address_snapshot}

        from app.services.gst_service import GSTService

        taxable = (
            Decimal(str(order.subtotal))
            - Decimal(str(order.discount_amount or 0))
            + Decimal(str(order.shipping_amount or 0))
        ).quantize(Decimal("0.01"))
        gst_meta = GSTService().calculate(taxable)

        return InvoiceResponse(
            invoice_number=order.invoice_number,
            order_number=order.order_number,
            status=order.status,
            payment_status=order.payment_status,
            currency=order.currency,
            subtotal=order.subtotal,
            shipping_amount=order.shipping_amount,
            tax_amount=order.tax_amount,
            discount_amount=order.discount_amount,
            total=order.total,
            shipping_address=shipping,
            billing_address=billing,
            items=[OrderItemResponse.model_validate(i) for i in (order.items or [])],
            created_at=order.created_at,
            gst=gst_meta,
        )

    @staticmethod
    def _to_response(order: Order) -> OrderResponse:
        return OrderResponse(
            id=order.id,
            order_number=order.order_number,
            invoice_number=order.invoice_number,
            customer_id=order.customer_id,
            status=order.status,
            payment_status=order.payment_status,
            subtotal=order.subtotal,
            shipping_amount=order.shipping_amount,
            tax_amount=order.tax_amount,
            discount_amount=order.discount_amount,
            total=order.total,
            currency=order.currency,
            coupon_code=order.coupon_code,
            notes=order.notes,
            item_count=order.item_count,
            items=[OrderItemResponse.model_validate(i) for i in (order.items or [])],
            created_at=order.created_at,
            updated_at=order.updated_at,
        )
