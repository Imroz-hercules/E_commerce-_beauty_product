"""Payment create / verify / get / refund orchestration."""

from __future__ import annotations

import json
import uuid
from datetime import date
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import BusinessException, ForbiddenException, NotFoundException
from app.models.auth.user import User
from app.models.customer.customer import Customer
from app.models.enums import OrderStatus, PaymentStatus, RoleType
from app.models.order.order import Order
from app.models.order.order_item import OrderItem
from app.models.order.order_status_history import OrderStatusHistory
from app.models.order.order_timeline import OrderTimeline
from app.models.order.payment import Payment
from app.models.order.refund import Refund
from app.repositories.customer.cart_repository import CartRepository
from app.repositories.customer.customer_repository import CustomerRepository
from app.repositories.customer.order_repository import (
    OrderRepository,
    OrderStatusHistoryRepository,
    OrderTimelineRepository,
)
from app.repositories.payments import PaymentRepository, RefundRepository
from app.schemas.payments import (
    CheckoutCustomer,
    CreatePaymentOrderRequest,
    CreatePaymentOrderResponse,
    PaymentSummary,
    RefundRequest,
    RefundResponse,
    VerifyPaymentRequest,
    VerifyPaymentResponse,
)
from app.services.base import BaseService
from app.services.customer.address_service import AddressService
from app.services.customer.cart_service import CartService
from app.services.customer.inventory_reservation_service import InventoryReservationService
from app.services.customer.order_service import OrderService, format_daily_number
from app.services.payments.fulfillment_service import PaymentFulfillmentService
from app.services.payments.inventory_commit_service import InventoryCommitService
from app.services.payments.razorpay_client import RazorpayClient, amount_to_paise
from app.validators.customer.address_validator import AddressValidator
from app.validators.customer.cart_validator import CartValidator


class PaymentService(BaseService):
    def __init__(
        self,
        db: Session,
        *,
        razorpay: RazorpayClient | None = None,
    ) -> None:
        super().__init__(db)
        self.payments = PaymentRepository(db)
        self.refunds = RefundRepository(db)
        self.orders = OrderRepository(db)
        self.status_history = OrderStatusHistoryRepository(db)
        self.timelines = OrderTimelineRepository(db)
        self.carts = CartRepository(db)
        self.customers = CustomerRepository(db)
        self.cart_service = CartService(db)
        self.address_service = AddressService(db)
        self.address_validator = AddressValidator(db)
        self.cart_validator = CartValidator(db)
        self.reservations = InventoryReservationService(db)
        self.fulfillment = PaymentFulfillmentService(db)
        self.inventory_commit = InventoryCommitService(db)
        self.razorpay = razorpay or RazorpayClient()

    def create_checkout(
        self,
        customer: Customer,
        payload: CreatePaymentOrderRequest,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CreatePaymentOrderResponse:
        settings.require_razorpay_keys()

        if payload.idempotency_key:
            existing = self.payments.get_by_idempotency_key(payload.idempotency_key)
            if existing is not None and existing.provider_order_id:
                return self._checkout_payload(customer, existing)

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

        active_items = [i for i in (cart.items or []) if not i.is_deleted]
        for item in active_items:
            self.cart_validator.validate_stock(item.product_id, item.quantity)

        today = date.today()
        order_seq = self.orders.next_daily_sequence("ORD", Order.order_number, today)
        order_number = format_daily_number("ORD", today, order_seq)
        currency = (
            summary.currency
            or settings.payment_currency
            or settings.default_currency
        )

        order = Order(
            order_number=order_number,
            invoice_number=None,
            customer_id=customer.id,
            status=OrderStatus.PENDING,
            payment_status=PaymentStatus.PENDING,
            subtotal=summary.subtotal,
            shipping_amount=summary.shipping,
            tax_amount=summary.gst,
            discount_amount=summary.discount,
            total=summary.grand_total,
            currency=currency,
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
            self.db.add(
                OrderItem(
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
            )
            self.reservations.reserve(
                item.product_id,
                item.quantity,
                reference=order_number,
                reference_type="order",
                reference_id=order.id,
                actor_id=actor_id,
            )
            # Cart intentionally NOT cleared until payment is captured

        self.status_history.add(
            OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.PENDING,
                label="Checkout started",
                note="Awaiting Razorpay payment",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )
        self.timelines.add(
            OrderTimeline(
                order_id=order.id,
                event="created",
                notes="Order created for payment",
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

        amount_paise = amount_to_paise(order.total)
        rz_order = self.razorpay.create_order(
            amount_paise=amount_paise,
            currency=currency,
            receipt=order_number[:40],
            notes={"internal_order_id": str(order.id)},
        )
        provider_order_id = str(rz_order.get("id") or "")
        if not provider_order_id:
            raise BusinessException("Razorpay did not return an order id")

        payment = Payment(
            order_id=order.id,
            amount=order.total,
            currency=currency,
            status=PaymentStatus.CREATED,
            provider=settings.payment_provider or "razorpay",
            provider_order_id=provider_order_id,
            idempotency_key=payload.idempotency_key,
            notes=payload.notes,
            gateway_response=json.dumps(rz_order),
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.payments.add(payment)
        payment.status = PaymentStatus.PENDING
        self.db.commit()

        payment = self.payments.get_by_id(payment.id)
        assert payment is not None
        return self._checkout_payload(customer, payment)

    def verify(
        self,
        customer: Customer,
        payload: VerifyPaymentRequest,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> VerifyPaymentResponse:
        settings.require_razorpay_keys()

        payment = self._resolve_payment_for_verify(payload)
        order = payment.order or self.orders.get_by_id(payment.order_id)
        if order is None or order.customer_id != customer.id:
            raise ForbiddenException("Payment does not belong to this customer")

        if self.fulfillment.is_captured(payment):
            return VerifyPaymentResponse(
                order=OrderService._to_response(order),
                payment=self._payment_summary(payment),
                gst=self.fulfillment._gst_meta(order),
                already_captured=True,
            )

        if payment.provider_order_id and payment.provider_order_id != payload.razorpay_order_id:
            raise BusinessException("razorpay_order_id does not match payment")

        ok = self.razorpay.verify_payment_signature(
            razorpay_order_id=payload.razorpay_order_id,
            razorpay_payment_id=payload.razorpay_payment_id,
            razorpay_signature=payload.razorpay_signature,
        )
        if not ok:
            raise BusinessException("Invalid payment signature")

        order, payment, gst_meta = self.fulfillment.fulfill(
            payment,
            provider_payment_id=payload.razorpay_payment_id,
            provider_signature=payload.razorpay_signature,
            gateway_response={
                "razorpay_payment_id": payload.razorpay_payment_id,
                "razorpay_order_id": payload.razorpay_order_id,
                "razorpay_signature": payload.razorpay_signature,
            },
            actor_id=actor_id,
            commit=True,
        )
        return VerifyPaymentResponse(
            order=OrderService._to_response(order),
            payment=self._payment_summary(payment),
            gst=gst_meta,
            already_captured=False,
        )

    def get_payment(
        self, customer: Customer, payment_id: uuid.UUID
    ) -> PaymentSummary:
        payment = self.payments.get_by_id(payment_id)
        if payment is None:
            raise NotFoundException("Payment not found")
        order = payment.order or self.orders.get_by_id(payment.order_id)
        if order is None or order.customer_id != customer.id:
            raise ForbiddenException("Payment does not belong to this customer")
        return self._payment_summary(payment)

    def refund(
        self,
        order_id: uuid.UUID,
        payload: RefundRequest,
        *,
        user: User,
        customer: Customer | None = None,
    ) -> RefundResponse:
        settings.require_razorpay_keys()
        order = self.orders.get_by_id(order_id)
        if order is None:
            raise NotFoundException("Order not found")

        is_admin = bool(
            user.role
            and user.role.role_type
            in {RoleType.ADMIN, RoleType.MANAGER, RoleType.SUPPORT}
        )
        is_owner = customer is not None and order.customer_id == customer.id
        if not is_admin and not is_owner:
            raise ForbiddenException("Not allowed to refund this order")

        payment = self._latest_captured_payment(order)
        if payment is None or not payment.provider_payment_id:
            raise BusinessException("No captured payment found for refund")

        amount = payload.amount if payload.amount is not None else Decimal(str(payment.amount))
        amount = amount.quantize(Decimal("0.01"))
        if amount > Decimal(str(payment.amount)):
            raise BusinessException("Refund amount exceeds payment amount")

        amount_paise = amount_to_paise(amount)
        rz_refund = self.razorpay.create_refund(
            payment.provider_payment_id,
            amount_paise=amount_paise,
            notes={"order_id": str(order.id), "reason": payload.reason or ""},
        )
        provider_refund_id = str(rz_refund.get("id") or "") or None

        full_refund = amount >= Decimal(str(payment.amount))
        refund_status = (
            PaymentStatus.REFUNDED if full_refund else PaymentStatus.PARTIALLY_REFUNDED
        )

        refund = Refund(
            payment_id=payment.id,
            order_id=order.id,
            provider_refund_id=provider_refund_id,
            amount=amount,
            status=refund_status,
            reason=payload.reason,
            gateway_response=json.dumps(rz_refund),
            created_by=user.id,
            updated_by=user.id,
        )
        self.refunds.add(refund)

        payment.refund_id = provider_refund_id
        payment.status = refund_status
        payment.updated_by = user.id
        order.payment_status = refund_status
        if full_refund:
            order.status = OrderStatus.REFUNDED
            self.inventory_commit.restock_return(order, actor_id=user.id)
            self.status_history.add(
                OrderStatusHistory(
                    order_id=order.id,
                    status=OrderStatus.REFUNDED,
                    label="Order refunded",
                    note=payload.reason or "Full refund",
                    created_by=user.id,
                    updated_by=user.id,
                )
            )
            self.timelines.add(
                OrderTimeline(
                    order_id=order.id,
                    event="refunded",
                    notes=payload.reason or "Full refund processed",
                    created_by=user.id,
                    updated_by=user.id,
                )
            )
        else:
            self.timelines.add(
                OrderTimeline(
                    order_id=order.id,
                    event="partially_refunded",
                    notes=f"Partial refund of {amount}",
                    created_by=user.id,
                    updated_by=user.id,
                )
            )

        self.db.commit()
        return RefundResponse(
            id=refund.id,
            payment_id=payment.id,
            order_id=order.id,
            provider_refund_id=provider_refund_id,
            amount=amount,
            status=refund_status,
            reason=payload.reason,
            order_status=order.status,
            payment_status=order.payment_status,
        )

    def _resolve_payment_for_verify(self, payload: VerifyPaymentRequest) -> Payment:
        payment: Payment | None = None
        if payload.payment_id is not None:
            payment = self.payments.get_by_id(payload.payment_id)
        if payment is None:
            payment = self.payments.get_by_provider_order_id(payload.razorpay_order_id)
        if payment is None:
            raise NotFoundException("Payment not found")
        return payment

    def _latest_captured_payment(self, order: Order) -> Payment | None:
        captured = [
            p
            for p in (order.payments or [])
            if not p.is_deleted
            and p.status
            in {
                PaymentStatus.CAPTURED,
                PaymentStatus.PAID,
                PaymentStatus.PARTIALLY_REFUNDED,
            }
        ]
        if captured:
            return sorted(captured, key=lambda p: p.created_at, reverse=True)[0]
        # Fallback query if relationship not loaded
        for p in order.payments or []:
            if p.provider_payment_id and self.fulfillment.is_captured(p):
                return p
        from sqlalchemy import select

        statement = (
            select(Payment)
            .where(
                Payment.order_id == order.id,
                Payment.is_deleted.is_(False),
                Payment.status.in_(
                    [
                        PaymentStatus.CAPTURED,
                        PaymentStatus.PARTIALLY_REFUNDED,
                    ]
                ),
            )
            .order_by(Payment.created_at.desc())
        )
        return self.db.scalars(statement).first()

    def _checkout_payload(
        self, customer: Customer, payment: Payment
    ) -> CreatePaymentOrderResponse:
        key_id, _ = settings.require_razorpay_keys()
        name = f"{customer.first_name} {customer.last_name}".strip()
        return CreatePaymentOrderResponse(
            key=key_id,
            amount=amount_to_paise(payment.amount),
            currency=payment.currency,
            order_id=payment.provider_order_id or "",
            internal_order_id=payment.order_id,
            payment_id=payment.id,
            customer=CheckoutCustomer(
                name=name,
                email=customer.email,
                phone=customer.phone,
            ),
        )

    @staticmethod
    def _payment_summary(payment: Payment) -> PaymentSummary:
        return PaymentSummary(
            id=payment.id,
            order_id=payment.order_id,
            amount=payment.amount,
            currency=payment.currency,
            status=payment.status,
            provider=payment.provider,
            provider_payment_id=payment.provider_payment_id,
            provider_order_id=payment.provider_order_id,
            paid_at=payment.paid_at,
            failure_reason=payment.failure_reason,
            created_at=payment.created_at,
            updated_at=payment.updated_at,
        )
