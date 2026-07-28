"""Billing schemas for POS, Quick Payment, and Returns."""

from __future__ import annotations

import uuid
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import OrderStatus, PaymentMode, PaymentStatus, SalesChannel


class PosLineItem(BaseModel):
    """Line item for POS sale."""

    product_id: uuid.UUID
    quantity: int = Field(gt=0)
    unit_price: Decimal | None = Field(default=None, description="Optional price override")
    discount_amount: Decimal = Field(default=Decimal("0"), ge=0)


class PosCashSaleRequest(BaseModel):
    """Complete POS cash sale."""

    customer_id: str | None = Field(
        default=None,
        description="Customer UUID, phone, email, or customer number (CUS-######)",
    )
    items: list[PosLineItem] = Field(min_length=1)
    discount_amount: Decimal = Field(default=Decimal("0"), ge=0)
    notes: str | None = None


class PosUpiQrRequest(BaseModel):
    """Generate QR for POS UPI sale."""

    customer_id: str | None = Field(
        default=None,
        description="Customer UUID, phone, email, or customer number (CUS-######)",
    )
    items: list[PosLineItem] = Field(min_length=1)
    discount_amount: Decimal = Field(default=Decimal("0"), ge=0)
    notes: str | None = None


class QuickPaymentRequest(BaseModel):
    """Quick payment (cash or UPI)."""

    customer_id: str | None = Field(
        default=None,
        description="Customer UUID, phone, email, or customer number (CUS-######)",
    )
    description: str = Field(min_length=1, max_length=500)
    amount: Decimal = Field(gt=0)
    payment_mode: PaymentMode
    notes: str | None = None


class CustomerSearchResult(BaseModel):
    """Customer hit for POS / Quick Payment picker."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    customer_number: str | None = None
    first_name: str
    last_name: str
    email: str
    phone: str | None = None


class BillingHistoryParams(BaseModel):
    """Sales history filters."""

    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=50, ge=1, le=200)
    channel: SalesChannel | None = None
    payment_mode: str | None = None
    status: PaymentStatus | None = None
    search: str | None = Field(default=None, description="Search by invoice, customer, phone")
    date_from: date | None = None
    date_to: date | None = None


class ReturnLineItem(BaseModel):
    """Line item for return."""

    order_item_id: uuid.UUID
    quantity: int = Field(gt=0)


class ReturnCreateRequest(BaseModel):
    """Create return/refund."""

    order_id: uuid.UUID
    reason: str
    refund_method: str = Field(description="cash or original")
    items: list[ReturnLineItem] | None = Field(
        default=None, description="For product returns; omit for quick payment"
    )
    amount: Decimal | None = Field(default=None, description="For partial quick refunds")


class ProductSearchResult(BaseModel):
    """Product search result for POS."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    sku: str
    barcode: str | None
    price: Decimal
    gst_percent: Decimal
    hsn_code: str | None
    thumbnail_url: str | None
    stock: int
    available: int


class PaymentStatusResponse(BaseModel):
    """Payment status for polling."""

    payment_id: uuid.UUID
    order_id: uuid.UUID
    status: PaymentStatus
    amount: Decimal
    paid_at: datetime | None = None
    invoice_number: str | None = None


class SaleResponse(BaseModel):
    """Sale completion response."""

    order_id: uuid.UUID
    order_number: str
    invoice_number: str | None
    payment_id: uuid.UUID
    amount: Decimal
    status: OrderStatus
    payment_status: PaymentStatus
    sales_channel: SalesChannel
    created_at: datetime


class QrPaymentResponse(BaseModel):
    """QR payment creation response."""

    payment_id: uuid.UUID
    order_id: uuid.UUID
    order_number: str
    amount: Decimal
    qr_payload: str
    qr_image_url: str
    razorpay_key_id: str | None = None
    razorpay_order_id: str | None = None
    payment_link_id: str | None = None
    payment_link_url: str | None = None


class HistoryRow(BaseModel):
    """Sales history row."""

    order_id: uuid.UUID
    invoice_number: str | None
    order_number: str
    customer_name: str
    customer_phone: str | None
    created_at: datetime
    payment_mode: str | None
    amount: Decimal
    channel: SalesChannel
    order_status: OrderStatus
    payment_status: PaymentStatus


class HistoryResponse(BaseModel):
    """Paginated sales history."""

    items: list[HistoryRow]
    total: int
    page: int
    page_size: int
    total_pages: int


class InvoiceLineItem(BaseModel):
    """Invoice line item."""

    order_item_id: uuid.UUID | None = None
    product_name: str
    sku: str
    hsn_code: str | None
    quantity: int
    unit_price: Decimal
    gst_percent: Decimal
    tax_amount: Decimal
    line_total: Decimal


class InvoiceResponse(BaseModel):
    """Full invoice/receipt."""

    order_id: uuid.UUID
    order_number: str
    invoice_number: str | None
    order_type: str
    sales_channel: SalesChannel
    customer_name: str
    customer_phone: str | None
    description: str | None
    items: list[InvoiceLineItem]
    subtotal: Decimal
    discount_amount: Decimal
    tax_amount: Decimal
    total: Decimal
    payment_mode: str | None
    payment_status: PaymentStatus
    qr_reference: str | None
    created_at: datetime
