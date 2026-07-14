"""Razorpay webhook processing with event idempotency."""

from __future__ import annotations

import json
import logging
from typing import Any

from sqlalchemy.orm import Session

from app.exceptions.base import UnauthorizedException
from app.models.order.webhook_event import WebhookEvent
from app.repositories.payments import PaymentRepository, WebhookEventRepository
from app.services.base import BaseService
from app.services.payments.fulfillment_service import PaymentFulfillmentService
from app.services.payments.razorpay_client import RazorpayClient

logger = logging.getLogger(__name__)


class WebhookService(BaseService):
    def __init__(
        self,
        db: Session,
        *,
        razorpay: RazorpayClient | None = None,
    ) -> None:
        super().__init__(db)
        self.events = WebhookEventRepository(db)
        self.payments = PaymentRepository(db)
        self.fulfillment = PaymentFulfillmentService(db)
        self.razorpay = razorpay or RazorpayClient()

    def handle(
        self,
        body: bytes,
        signature: str | None,
    ) -> dict[str, Any]:
        if not signature:
            raise UnauthorizedException("Missing X-Razorpay-Signature")

        if not self.razorpay.verify_webhook_signature(body, signature):
            raise UnauthorizedException("Invalid webhook signature")

        try:
            payload = json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise UnauthorizedException("Invalid webhook payload") from exc

        event_type = str(payload.get("event") or "")
        event_id = self._event_id(payload)

        existing = self.events.get_by_event_id(event_id)
        if existing is not None and existing.processed:
            return {"ok": True, "duplicate": True, "event_id": event_id}

        if existing is None:
            existing = WebhookEvent(
                provider="razorpay",
                event_id=event_id,
                event_type=event_type or "unknown",
                payload=body.decode("utf-8", errors="replace"),
                processed=False,
            )
            self.events.add(existing)
            self.db.flush()

        try:
            self._dispatch(event_type, payload)
            existing.processed = True
            self.db.commit()
        except Exception as exc:  # noqa: BLE001 — acknowledge webhook to avoid retry storms
            self.db.rollback()
            logger.exception("Webhook processing failed for %s: %s", event_id, exc)
            existing = self.events.get_by_event_id(event_id)
            if existing is None:
                self.events.add(
                    WebhookEvent(
                        provider="razorpay",
                        event_id=event_id,
                        event_type=event_type or "unknown",
                        payload=body.decode("utf-8", errors="replace"),
                        processed=False,
                    )
                )
                self.db.commit()
            return {
                "ok": False,
                "duplicate": False,
                "event_id": event_id,
                "event": event_type,
                "error": str(exc),
            }

        return {"ok": True, "duplicate": False, "event_id": event_id, "event": event_type}

    def _dispatch(self, event_type: str, payload: dict[str, Any]) -> None:
        entity = (payload.get("payload") or {})
        if event_type in {"payment.captured", "order.paid"}:
            payment_entity = (entity.get("payment") or {}).get("entity") or {}
            if not payment_entity and event_type == "order.paid":
                # order.paid may nest differently; try payment from order notes
                order_entity = (entity.get("order") or {}).get("entity") or {}
                payment = self.payments.get_by_provider_order_id(
                    str(order_entity.get("id") or "")
                )
                if payment is not None:
                    self.fulfillment.fulfill(
                        payment,
                        gateway_response=payload,
                        commit=False,
                    )
                return

            provider_order_id = str(payment_entity.get("order_id") or "")
            provider_payment_id = str(payment_entity.get("id") or "")
            payment = None
            if provider_payment_id:
                payment = self.payments.get_by_provider_payment_id(provider_payment_id)
            if payment is None and provider_order_id:
                payment = self.payments.get_by_provider_order_id(provider_order_id)
            if payment is None:
                logger.warning(
                    "Webhook %s: payment not found order=%s payment=%s",
                    event_type,
                    provider_order_id,
                    provider_payment_id,
                )
                return
            self.fulfillment.fulfill(
                payment,
                provider_payment_id=provider_payment_id or None,
                gateway_response=payload,
                commit=False,
            )
            return

        if event_type == "payment.failed":
            payment_entity = (entity.get("payment") or {}).get("entity") or {}
            provider_order_id = str(payment_entity.get("order_id") or "")
            provider_payment_id = str(payment_entity.get("id") or "")
            payment = None
            if provider_payment_id:
                payment = self.payments.get_by_provider_payment_id(provider_payment_id)
            if payment is None and provider_order_id:
                payment = self.payments.get_by_provider_order_id(provider_order_id)
            if payment is None:
                logger.warning("Webhook payment.failed: payment not found")
                return
            error = payment_entity.get("error_description") or payment_entity.get(
                "error_reason"
            )
            self.fulfillment.mark_failed(
                payment,
                failure_reason=str(error) if error else "Payment failed",
                gateway_response=payload,
                commit=False,
            )
            return

        if event_type == "refund.processed":
            refund_entity = (entity.get("refund") or {}).get("entity") or {}
            provider_payment_id = str(refund_entity.get("payment_id") or "")
            payment = (
                self.payments.get_by_provider_payment_id(provider_payment_id)
                if provider_payment_id
                else None
            )
            if payment is None:
                logger.warning("Webhook refund.processed: payment not found")
                return
            payment.refund_id = str(refund_entity.get("id") or "") or payment.refund_id
            payment.gateway_response = json.dumps(payload)
            # Status updates for refunds are driven by the refund API path;
            # webhook acknowledges processing.
            self.db.flush()
            return

        logger.info("Unhandled Razorpay webhook event: %s", event_type)

    @staticmethod
    def _event_id(payload: dict[str, Any]) -> str:
        if payload.get("id"):
            return str(payload["id"])
        # Synthetic idempotency key when provider omits id
        event = payload.get("event") or "unknown"
        created = payload.get("created_at") or ""
        return f"{event}:{created}:{hash(json.dumps(payload, sort_keys=True))}"
