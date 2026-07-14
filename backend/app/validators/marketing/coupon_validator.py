"""Coupon validation rules."""

from __future__ import annotations

from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.exceptions.base import ConflictException, NotFoundException, ValidationException
from app.models.enums import CouponScope, CouponType
from app.models.marketing.coupon import Coupon
from app.repositories.marketing.coupon_repository import CouponRepository
from app.schemas.marketing.coupon import CouponCreate, CouponUpdate, CouponValidateRequest


class CouponValidator:
    def __init__(self, db: Session) -> None:
        self.coupons = CouponRepository(db)

    def get_or_404(self, coupon_id) -> Coupon:
        coupon = self.coupons.get_by_id(coupon_id)
        if coupon is None:
            raise NotFoundException("Coupon not found")
        return coupon

    def validate_create(self, payload: CouponCreate) -> None:
        if self.coupons.code_exists(payload.code):
            raise ConflictException(f"Coupon code '{payload.code}' already exists")
        self._validate_value(payload.coupon_type, payload.value)

    def validate_update(self, coupon: Coupon, payload: CouponUpdate) -> None:
        if payload.value is not None or payload.coupon_type is not None:
            ctype = payload.coupon_type or coupon.coupon_type
            value = payload.value if payload.value is not None else coupon.value
            self._validate_value(ctype, value)

    def _validate_value(self, coupon_type: CouponType, value: Decimal) -> None:
        if coupon_type == CouponType.PERCENT and value > Decimal("100"):
            raise ValidationException("Percent coupon value cannot exceed 100")

    def validate_for_checkout(
        self, payload: CouponValidateRequest
    ) -> tuple[bool, str, Decimal, Decimal | None, Coupon | None]:
        """
        Returns (valid, message, discount, shipping_discount, coupon).

        Does NOT mutate usage_count — application happens at payment phase.
        """
        coupon = self.coupons.get_by_code(payload.code)
        if coupon is None:
            return False, "Coupon not found", Decimal("0"), None, None
        if not coupon.is_active:
            return False, "Coupon is inactive", Decimal("0"), None, coupon

        now = datetime.now(UTC)
        if coupon.starts_at and coupon.starts_at > now:
            return False, "Coupon not yet active", Decimal("0"), None, coupon
        if coupon.expires_at and coupon.expires_at < now:
            return False, "Coupon has expired", Decimal("0"), None, coupon
        if coupon.usage_limit is not None and coupon.usage_count >= coupon.usage_limit:
            return False, "Coupon usage limit reached", Decimal("0"), None, coupon
        if payload.subtotal < (coupon.min_order_amount or Decimal("0")):
            return (
                False,
                f"Minimum order amount is {coupon.min_order_amount}",
                Decimal("0"),
                None,
                coupon,
            )
        if coupon.first_order_only and not payload.is_first_order:
            return False, "Coupon is for first order only", Decimal("0"), None, coupon

        if not self._scope_matches(coupon, payload):
            return False, "Coupon not applicable to cart items", Decimal("0"), None, coupon

        discount = Decimal("0.00")
        shipping_discount: Decimal | None = None

        if coupon.coupon_type == CouponType.PERCENT:
            discount = (payload.subtotal * coupon.value / Decimal("100")).quantize(
                Decimal("0.01")
            )
            if coupon.max_discount is not None:
                discount = min(discount, Decimal(str(coupon.max_discount)))
        elif coupon.coupon_type == CouponType.FIXED:
            discount = min(Decimal(str(coupon.value)), payload.subtotal).quantize(
                Decimal("0.01")
            )
        elif coupon.coupon_type == CouponType.FREE_SHIPPING:
            shipping_discount = Decimal("0.00")  # caller interprets as free
            discount = Decimal("0.00")

        return True, "Coupon is valid", discount, shipping_discount, coupon

    def _scope_matches(self, coupon: Coupon, payload: CouponValidateRequest) -> bool:
        if coupon.scope == CouponScope.STORE:
            return True
        if coupon.scope == CouponScope.PRODUCTS:
            allowed = set(coupon.applicable_product_ids or [])
            if not allowed:
                return True
            return bool(allowed.intersection(payload.product_ids))
        if coupon.scope == CouponScope.CATEGORIES:
            allowed = set(coupon.applicable_category_ids or [])
            if not allowed:
                return True
            return bool(allowed.intersection(payload.category_ids))
        if coupon.scope == CouponScope.BRANDS:
            allowed = set(coupon.applicable_brand_ids or [])
            if not allowed:
                return True
            return bool(allowed.intersection(payload.brand_ids))
        return True
