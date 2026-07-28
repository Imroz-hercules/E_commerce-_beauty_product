"""Razorpay SDK wrapper — keys only from settings / env."""

from __future__ import annotations

import hashlib
import hmac
from decimal import Decimal
from typing import Any

from app.core.config import Settings, settings
from app.exceptions.base import BusinessException


def amount_to_paise(amount: Decimal | float | int | str) -> int:
    """Convert major currency units to paise (smallest INR unit)."""
    value = Decimal(str(amount)).quantize(Decimal("0.01"))
    return int((value * 100).to_integral_value())


def paise_to_amount(paise: int) -> Decimal:
    return (Decimal(paise) / Decimal(100)).quantize(Decimal("0.01"))


class RazorpayClient:
    """Thin wrapper around the official razorpay package."""

    def __init__(self, app_settings: Settings | None = None) -> None:
        self.settings = app_settings or settings
        self._client: Any | None = None

    @property
    def client(self) -> Any:
        if self._client is None:
            key_id, key_secret = self.settings.require_razorpay_keys()
            try:
                import razorpay
            except ImportError as exc:
                raise BusinessException(
                    "razorpay package is not installed"
                ) from exc
            self._client = razorpay.Client(auth=(key_id, key_secret))
        return self._client

    def create_order(
        self,
        *,
        amount_paise: int,
        currency: str,
        receipt: str,
        notes: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "amount": amount_paise,
            "currency": currency,
            "receipt": receipt,
            "payment_capture": 1,
        }
        if notes:
            payload["notes"] = notes
        return dict(self.client.order.create(data=payload))

    def verify_payment_signature(
        self,
        *,
        razorpay_order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
    ) -> bool:
        params = {
            "razorpay_order_id": razorpay_order_id,
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature,
        }
        try:
            self.client.utility.verify_payment_signature(params)
            return True
        except Exception:  # noqa: BLE001 — SDK raises SignatureVerificationError
            return False

    def verify_webhook_signature(self, body: bytes | str, signature: str) -> bool:
        secret = self.settings.require_razorpay_webhook_secret()
        body_str = body.decode("utf-8") if isinstance(body, bytes) else body
        try:
            self.client.utility.verify_webhook_signature(body_str, signature, secret)
            return True
        except Exception:  # noqa: BLE001
            # Fallback HMAC for local/dev when SDK verification path differs
            expected = hmac.new(
                secret.encode("utf-8"),
                body_str.encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()
            return hmac.compare_digest(expected, signature)

    def create_refund(
        self,
        provider_payment_id: str,
        *,
        amount_paise: int | None = None,
        notes: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        data: dict[str, Any] = {}
        if amount_paise is not None:
            data["amount"] = amount_paise
        if notes:
            data["notes"] = notes
        return dict(self.client.payment.refund(provider_payment_id, data or None))

    def fetch_payment(self, provider_payment_id: str) -> dict[str, Any]:
        return dict(self.client.payment.fetch(provider_payment_id))

    def fetch_order(self, provider_order_id: str) -> dict[str, Any]:
        """Fetch Razorpay order details for polling."""
        return dict(self.client.order.fetch(provider_order_id))

    def fetch_order_payments(self, provider_order_id: str) -> dict[str, Any]:
        """List payments captured against a Razorpay order."""
        return dict(self.client.order.payments(provider_order_id))

    def create_payment_link(
        self,
        *,
        amount_paise: int,
        currency: str,
        description: str,
        reference_id: str,
        notes: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        """Create a Razorpay payment link (UPI-friendly QR for POS counters)."""
        payload: dict[str, Any] = {
            "amount": amount_paise,
            "currency": currency,
            "accept_partial": False,
            "description": description[:2048],
            "reference_id": reference_id[:40],
            "notify": {"sms": False, "email": False},
            "reminder_enable": False,
            "options": {"checkout": {"method": {"upi": True, "card": True, "netbanking": True}}},
        }
        if notes:
            payload["notes"] = notes
        return dict(self.client.payment_link.create(payload))

    def fetch_payment_link(self, payment_link_id: str) -> dict[str, Any]:
        return dict(self.client.payment_link.fetch(payment_link_id))

    def create_upi_qr(
        self,
        *,
        amount_paise: int,
        name: str,
        description: str,
        notes: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        """Create a single-use UPI QR code (Razorpay QR Codes API)."""
        payload: dict[str, Any] = {
            "type": "upi_qr",
            "name": name[:255],
            "usage": "single_use",
            "fixed_amount": True,
            "payment_amount": amount_paise,
            "description": description[:2048],
        }
        if notes:
            payload["notes"] = notes
        return dict(self.client.qrcode.create(payload))

    def fetch_qr(self, qr_id: str) -> dict[str, Any]:
        return dict(self.client.qrcode.fetch(qr_id))
