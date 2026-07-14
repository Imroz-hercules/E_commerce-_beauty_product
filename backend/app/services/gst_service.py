"""GST calculation stub (no real GST rules yet)."""

from __future__ import annotations

from decimal import Decimal

from app.services.business_rule_service import BusinessRuleService


class GSTService:
    """Mock GST calculator — Phase 13 stub."""

    def __init__(self, business_rules: BusinessRuleService | None = None) -> None:
        self.business_rules = business_rules

    def calculate(
        self,
        taxable_amount: Decimal,
        gst_percent: Decimal | None = None,
    ) -> dict[str, Decimal]:
        percent = gst_percent
        if percent is None:
            if self.business_rules is not None:
                percent = self.business_rules.get_gst_percent()
            else:
                percent = Decimal("18")
        taxable = Decimal(str(taxable_amount)).quantize(Decimal("0.01"))
        pct = Decimal(str(percent)).quantize(Decimal("0.01"))
        gst_amount = (taxable * pct / Decimal("100")).quantize(Decimal("0.01"))
        total_with_gst = (taxable + gst_amount).quantize(Decimal("0.01"))
        return {
            "taxable": taxable,
            "gst_percent": pct,
            "gst_amount": gst_amount,
            "total_with_gst": total_with_gst,
        }
