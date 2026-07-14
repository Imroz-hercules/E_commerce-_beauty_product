"""Customer profile schemas."""

from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class CustomerUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    avatar_url: str | None = Field(default=None, max_length=500)
    email: EmailStr | None = None


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    customer_number: str | None
    email: str
    first_name: str
    last_name: str
    phone: str | None
    avatar_url: str | None
    status: str
    total_orders: int
    lifetime_spend: Decimal
    email_verified: bool
    user_id: uuid.UUID | None
    created_at: datetime
    updated_at: datetime


class DashboardResponse(BaseModel):
    recent_orders: list[dict]
    wishlist_count: int
    cart_count: int
    address_count: int
    account_completion: int
    recommended_products: list = Field(default_factory=list)
