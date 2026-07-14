"""Coupon schemas."""

from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.enums import CouponScope, CouponType


class CouponBase(BaseModel):
    code: str = Field(..., min_length=1, max_length=50)
    description: str | None = None
    coupon_type: CouponType = CouponType.PERCENT
    value: Decimal = Field(..., ge=0)
    min_order_amount: Decimal = Field(default=Decimal("0"), ge=0)
    max_discount: Decimal | None = Field(default=None, ge=0)
    scope: CouponScope = CouponScope.STORE
    applicable_product_ids: list[UUID] | None = None
    applicable_category_ids: list[UUID] | None = None
    applicable_brand_ids: list[UUID] | None = None
    first_order_only: bool = False
    customer_group: str | None = None
    usage_limit: int | None = Field(default=None, ge=1)
    per_customer_limit: int | None = Field(default=None, ge=1)
    starts_at: datetime | None = None
    expires_at: datetime | None = None
    is_active: bool = True


class CouponCreate(CouponBase):
    pass


class CouponUpdate(BaseModel):
    description: str | None = None
    coupon_type: CouponType | None = None
    value: Decimal | None = Field(default=None, ge=0)
    min_order_amount: Decimal | None = Field(default=None, ge=0)
    max_discount: Decimal | None = Field(default=None, ge=0)
    scope: CouponScope | None = None
    applicable_product_ids: list[UUID] | None = None
    applicable_category_ids: list[UUID] | None = None
    applicable_brand_ids: list[UUID] | None = None
    first_order_only: bool | None = None
    customer_group: str | None = None
    usage_limit: int | None = Field(default=None, ge=1)
    per_customer_limit: int | None = Field(default=None, ge=1)
    starts_at: datetime | None = None
    expires_at: datetime | None = None
    is_active: bool | None = None


class CouponResponse(CouponBase):
    id: UUID
    usage_count: int = 0
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class CouponBrief(BaseModel):
    id: UUID
    code: str
    coupon_type: CouponType
    value: Decimal
    scope: CouponScope

    model_config = {"from_attributes": True}


class CouponValidateRequest(BaseModel):
    code: str
    subtotal: Decimal = Field(..., ge=0)
    customer_id: UUID | None = None
    product_ids: list[UUID] = Field(default_factory=list)
    brand_ids: list[UUID] = Field(default_factory=list)
    category_ids: list[UUID] = Field(default_factory=list)
    is_first_order: bool = False


class CouponValidateResponse(BaseModel):
    """Validate only — does not mutate usage_count (applied at payment later)."""

    valid: bool
    discount: Decimal = Decimal("0.00")
    shipping_discount: Decimal | None = None
    message: str = ""
    reason: str | None = None
    coupon: CouponBrief | None = None
