"""Phase 13 — inventory, marketing, settings, analytics unit tests."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta
from decimal import Decimal
from unittest.mock import MagicMock

import pytest

from app.exceptions.base import ValidationException
from app.models.enums import CouponScope, CouponType, InventoryAdjustmentType
from app.models.marketing.coupon import Coupon
from app.schemas.inventory.inventory import InventoryAdjustRequest
from app.schemas.marketing.coupon import CouponValidateRequest
from app.security.permissions import (
    PERMISSION_LABELS,
    ROLE_PERMISSIONS,
    Permission,
)
from app.services.business_rule_service import BusinessRuleService
from app.services.gst_service import GSTService
from app.services.settings.settings_service import SettingsService
from app.validators.inventory.inventory_validator import InventoryValidator
from app.validators.marketing.coupon_validator import CouponValidator


def test_permission_keys_phase13() -> None:
    assert Permission.INVENTORY_VIEW == "inventory.view"
    assert Permission.INVENTORY_ADJUST == "inventory.adjust"
    assert Permission.SETTINGS_UPDATE == "settings.update"
    assert Permission.ANALYTICS_READ == "analytics.read"
    assert Permission.MARKETING_READ == "marketing.read"
    assert Permission.COUPON_VALIDATE == "coupon.validate"
    assert "inventory.write" not in {p.value for p in Permission if p.name.startswith("INVENTORY")}
    assert Permission.INVENTORY_VIEW in ROLE_PERMISSIONS["inventory"]
    assert Permission.INVENTORY_ADJUST in ROLE_PERMISSIONS["inventory"]
    assert Permission.MARKETING_READ in ROLE_PERMISSIONS["marketing"]
    assert Permission.COUPON_CREATE in ROLE_PERMISSIONS["marketing"]
    assert Permission.ANALYTICS_READ in ROLE_PERMISSIONS["manager"]
    assert Permission.REPORTS_READ in ROLE_PERMISSIONS["manager"]
    for key in (
        Permission.INVENTORY_VIEW,
        Permission.INVENTORY_ADJUST,
        Permission.SETTINGS_UPDATE,
        Permission.ANALYTICS_READ,
        Permission.COUPON_READ,
        Permission.MARKETING_READ,
    ):
        assert key.value in PERMISSION_LABELS


def test_business_rule_service_falls_back_to_config() -> None:
    rules = BusinessRuleService(db=None)
    assert rules.get_free_shipping_threshold() == Decimal("999")
    assert rules.get_standard_shipping() == Decimal("49")
    assert rules.get_max_cart_qty() == 10
    assert rules.get_gst_percent() == Decimal("18")


def test_gst_service_stub() -> None:
    result = GSTService().calculate(Decimal("100.00"), gst_percent=Decimal("18"))
    assert result["taxable"] == Decimal("100.00")
    assert result["gst_percent"] == Decimal("18.00")
    assert result["gst_amount"] == Decimal("18.00")
    assert result["total_with_gst"] == Decimal("118.00")


def test_gst_service_uses_business_rules() -> None:
    rules = BusinessRuleService(db=None)
    result = GSTService(rules).calculate(Decimal("200"))
    assert result["gst_percent"] == Decimal("18.00")
    assert result["gst_amount"] == Decimal("36.00")


def _coupon(
    *,
    code: str = "SAVE10",
    coupon_type: CouponType = CouponType.PERCENT,
    value: Decimal = Decimal("10"),
    min_order: Decimal = Decimal("0"),
    expires_at: datetime | None = None,
    is_active: bool = True,
) -> Coupon:
    return Coupon(
        id=uuid.uuid4(),
        code=code,
        coupon_type=coupon_type,
        value=value,
        min_order_amount=min_order,
        scope=CouponScope.STORE,
        usage_count=0,
        is_active=is_active,
        expires_at=expires_at,
        first_order_only=False,
    )


def test_coupon_validate_percent() -> None:
    validator = CouponValidator(MagicMock())
    coupon = _coupon(coupon_type=CouponType.PERCENT, value=Decimal("10"))
    validator.coupons.get_by_code = MagicMock(return_value=coupon)  # type: ignore[method-assign]
    valid, message, discount, shipping, _ = validator.validate_for_checkout(
        CouponValidateRequest(code="SAVE10", subtotal=Decimal("200"))
    )
    assert valid is True
    assert discount == Decimal("20.00")
    assert shipping is None
    assert "valid" in message.lower()


def test_coupon_validate_fixed() -> None:
    validator = CouponValidator(MagicMock())
    coupon = _coupon(code="FLAT50", coupon_type=CouponType.FIXED, value=Decimal("50"))
    validator.coupons.get_by_code = MagicMock(return_value=coupon)  # type: ignore[method-assign]
    valid, _, discount, _, _ = validator.validate_for_checkout(
        CouponValidateRequest(code="FLAT50", subtotal=Decimal("200"))
    )
    assert valid is True
    assert discount == Decimal("50.00")


def test_coupon_validate_min_order() -> None:
    validator = CouponValidator(MagicMock())
    coupon = _coupon(min_order=Decimal("500"))
    validator.coupons.get_by_code = MagicMock(return_value=coupon)  # type: ignore[method-assign]
    valid, message, discount, _, _ = validator.validate_for_checkout(
        CouponValidateRequest(code="SAVE10", subtotal=Decimal("100"))
    )
    assert valid is False
    assert discount == Decimal("0")
    assert "minimum" in message.lower()


def test_coupon_validate_expired() -> None:
    validator = CouponValidator(MagicMock())
    coupon = _coupon(expires_at=datetime.now(UTC) - timedelta(days=1))
    validator.coupons.get_by_code = MagicMock(return_value=coupon)  # type: ignore[method-assign]
    valid, message, _, _, _ = validator.validate_for_checkout(
        CouponValidateRequest(code="SAVE10", subtotal=Decimal("100"))
    )
    assert valid is False
    assert "expired" in message.lower()


def test_inventory_adjust_no_negative() -> None:
    inv = MagicMock()
    inv.stock = 5
    inv.reserved = 0
    validator = InventoryValidator(MagicMock())
    validator.get_inventory = MagicMock(return_value=inv)  # type: ignore[method-assign]
    payload = InventoryAdjustRequest(
        adjustment_type=InventoryAdjustmentType.ADJUSTMENT,
        quantity_delta=-10,
        reference_type="manual",
    )
    with pytest.raises(ValidationException, match="negative"):
        validator.validate_adjust(uuid.uuid4(), payload)


def test_inventory_adjust_absolute_ok() -> None:
    inv = MagicMock()
    inv.stock = 5
    inv.reserved = 2
    validator = InventoryValidator(MagicMock())
    validator.get_inventory = MagicMock(return_value=inv)  # type: ignore[method-assign]
    payload = InventoryAdjustRequest(
        adjustment_type=InventoryAdjustmentType.ADJUSTMENT,
        new_stock=10,
        reference_type="restock",
    )
    _, delta, new_stock = validator.validate_adjust(uuid.uuid4(), payload)
    assert delta == 5
    assert new_stock == 10


def test_settings_cache_invalidate() -> None:
    SettingsService._cache = {"FREE_SHIPPING_THRESHOLD": "999"}
    SettingsService._cache_loaded_at = 1_000_000.0
    assert SettingsService._cache
    svc = SettingsService(MagicMock(), cache_ttl_seconds=60)
    svc.invalidate_cache()
    assert SettingsService._cache == {}
    assert SettingsService._cache_loaded_at == 0.0


def test_settings_cache_freshness() -> None:
    SettingsService._cache = {"A": "1"}
    SettingsService._cache_loaded_at = __import__("time").monotonic()
    svc = SettingsService(MagicMock(), cache_ttl_seconds=60)
    assert svc._cache_fresh() is True
    svc.invalidate_cache()
    assert svc._cache_fresh() is False
