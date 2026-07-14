"""Order schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import OrderStatus, PaymentStatus


class OrderCreate(BaseModel):
    shipping_address_id: uuid.UUID
    billing_address_id: uuid.UUID | None = None
    notes: str | None = None
    coupon_code: str | None = Field(default=None, max_length=50)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID | None
    product_name: str
    sku: str
    thumbnail_url: str | None
    quantity: int
    unit_price: Decimal
    line_total: Decimal


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    order_number: str
    invoice_number: str | None
    customer_id: uuid.UUID
    status: OrderStatus
    payment_status: PaymentStatus
    subtotal: Decimal
    shipping_amount: Decimal
    tax_amount: Decimal
    discount_amount: Decimal
    total: Decimal
    currency: str
    coupon_code: str | None
    notes: str | None
    item_count: int
    items: list[OrderItemResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class TimelineEntryResponse(BaseModel):
    source: str  # status_history | timeline
    event: str
    notes: str | None = None
    status: str | None = None
    label: str | None = None
    created_by: uuid.UUID | None = None
    created_at: datetime


class OrderTimelineResponse(BaseModel):
    order_id: uuid.UUID
    events: list[TimelineEntryResponse]


class InvoiceResponse(BaseModel):
    invoice_number: str | None
    order_number: str
    status: OrderStatus
    payment_status: PaymentStatus
    currency: str
    subtotal: Decimal
    shipping_amount: Decimal
    tax_amount: Decimal
    discount_amount: Decimal
    total: Decimal
    shipping_address: dict | None = None
    billing_address: dict | None = None
    items: list[OrderItemResponse]
    created_at: datetime
    gst: dict[str, Decimal] | None = None
