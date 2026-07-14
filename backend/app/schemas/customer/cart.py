"""Cart schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class CartItemCreate(BaseModel):
    product_id: uuid.UUID
    quantity: int = Field(default=1, ge=1)


class CartItemUpdate(BaseModel):
    quantity: int = Field(ge=1)


class CartProductBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    slug: str
    sku: str
    price: Decimal
    gst_percent: Decimal
    thumbnail_url: str | None = None


class CartItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    product_id: uuid.UUID
    quantity: int
    unit_price: Decimal
    line_total: Decimal | None = None
    product: CartProductBrief | None = None
    created_at: datetime
    updated_at: datetime


class CartResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    customer_id: uuid.UUID
    currency: str
    items: list[CartItemResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class CartSummaryResponse(BaseModel):
    items: list[CartItemResponse]
    subtotal: Decimal
    discount: Decimal
    gst: Decimal
    shipping: Decimal
    grand_total: Decimal
    item_count: int
    total_quantity: int
    currency: str
    validation_messages: list[str] = Field(default_factory=list)
