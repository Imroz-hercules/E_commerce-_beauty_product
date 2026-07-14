"""Payment API schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import OrderStatus, PaymentStatus
from app.schemas.customer.order import OrderResponse


class CreatePaymentOrderRequest(BaseModel):
    shipping_address_id: uuid.UUID
    billing_address_id: uuid.UUID | None = None
    notes: str | None = None
    coupon_code: str | None = Field(default=None, max_length=50)
    idempotency_key: str | None = Field(default=None, max_length=100)


class CheckoutCustomer(BaseModel):
    name: str
    email: str
    phone: str | None = None


class CreatePaymentOrderResponse(BaseModel):
    key: str
    amount: int
    currency: str
    order_id: str
    internal_order_id: uuid.UUID
    payment_id: uuid.UUID
    customer: CheckoutCustomer


class VerifyPaymentRequest(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str
    payment_id: uuid.UUID | None = None


class PaymentSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    order_id: uuid.UUID
    amount: Decimal
    currency: str
    status: PaymentStatus
    provider: str
    provider_payment_id: str | None = None
    provider_order_id: str | None = None
    paid_at: datetime | None = None
    failure_reason: str | None = None
    created_at: datetime
    updated_at: datetime


class VerifyPaymentResponse(BaseModel):
    order: OrderResponse
    payment: PaymentSummary
    gst: dict[str, Decimal] | None = None
    already_captured: bool = False


class RefundRequest(BaseModel):
    amount: Decimal | None = Field(
        default=None,
        description="Refund amount in INR. Defaults to full payment amount.",
        gt=0,
    )
    reason: str | None = Field(default=None, max_length=500)


class RefundResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    payment_id: uuid.UUID
    order_id: uuid.UUID
    provider_refund_id: str | None
    amount: Decimal
    status: PaymentStatus
    reason: str | None
    order_status: OrderStatus | None = None
    payment_status: PaymentStatus | None = None
