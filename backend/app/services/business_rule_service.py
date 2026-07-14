"""Business rule helpers reading SettingsService + app config."""

from __future__ import annotations

from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.services.settings.settings_service import SettingsService


class BusinessRuleService:
    """Central store commerce thresholds / limits."""

    def __init__(
        self,
        db: Session | None = None,
        *,
        settings: Settings | None = None,
        settings_service: SettingsService | None = None,
    ) -> None:
        self.config = settings or get_settings()
        if settings_service is not None:
            self.settings_service = settings_service
        elif db is not None:
            self.settings_service = SettingsService(db)
        else:
            self.settings_service = None

    def _decimal(self, key: str, fallback: Decimal) -> Decimal:
        if self.settings_service is None:
            return Decimal(str(fallback))
        raw = self.settings_service.get_value(key)
        if raw is None or raw == "":
            return Decimal(str(fallback))
        try:
            return Decimal(str(raw))
        except Exception:
            return Decimal(str(fallback))

    def _int(self, key: str, fallback: int) -> int:
        if self.settings_service is None:
            return int(fallback)
        raw = self.settings_service.get_value(key)
        if raw is None or raw == "":
            return int(fallback)
        try:
            return int(raw)
        except Exception:
            return int(fallback)

    def get_free_shipping_threshold(self) -> Decimal:
        return self._decimal(
            "FREE_SHIPPING_THRESHOLD", self.config.free_shipping_threshold
        )

    def get_standard_shipping(self) -> Decimal:
        return self._decimal("STANDARD_SHIPPING", self.config.standard_shipping_amount)

    def get_max_cart_qty(self) -> int:
        return self._int("MAX_CART_ITEM_QUANTITY", self.config.max_cart_item_quantity)

    def get_gst_percent(self) -> Decimal:
        return self._decimal("GST_PERCENTAGE", Decimal("18"))
