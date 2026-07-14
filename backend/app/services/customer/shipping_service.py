"""Shipping amount calculation from settings / business rules."""

from __future__ import annotations

from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.services.business_rule_service import BusinessRuleService


class ShippingService:
    def __init__(
        self,
        settings: Settings | None = None,
        *,
        db: Session | None = None,
        business_rules: BusinessRuleService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        if business_rules is not None:
            self.business_rules = business_rules
        elif db is not None:
            self.business_rules = BusinessRuleService(db, settings=self.settings)
        else:
            self.business_rules = None

    def calculate(self, subtotal: Decimal) -> Decimal:
        """Free shipping at/above threshold; otherwise standard amount."""
        if self.business_rules is not None:
            threshold = self.business_rules.get_free_shipping_threshold()
            standard = self.business_rules.get_standard_shipping()
        else:
            threshold = self.settings.free_shipping_threshold
            standard = self.settings.standard_shipping_amount
        if subtotal >= threshold:
            return Decimal("0.00")
        return Decimal(str(standard)).quantize(Decimal("0.01"))
