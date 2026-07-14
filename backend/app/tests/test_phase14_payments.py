"""Phase 14 — Razorpay payments unit tests (mocked SDK, no live API)."""

from __future__ import annotations

import hashlib
import hmac
import uuid
from datetime import UTC, datetime
from decimal import Decimal
from unittest.mock import MagicMock, patch

from app.models.enums import OrderStatus, PaymentStatus
from app.models.order.order import Order
from app.models.order.payment import Payment
from app.services.payments.fulfillment_service import PaymentFulfillmentService
from app.services.payments.razorpay_client import (
    RazorpayClient,
    amount_to_paise,
    paise_to_amount,
)


def test_amount_to_paise() -> None:
    assert amount_to_paise(Decimal("2500.00")) == 250000
    assert amount_to_paise(Decimal("99.99")) == 9999
    assert amount_to_paise("10.50") == 1050
    assert paise_to_amount(250000) == Decimal("2500.00")


def test_payment_status_enum_values() -> None:
    assert PaymentStatus.CREATED == "created"
    assert PaymentStatus.PENDING == "pending"
    assert PaymentStatus.AUTHORIZED == "authorized"
    assert PaymentStatus.CAPTURED == "captured"
    assert PaymentStatus.FAILED == "failed"
    assert PaymentStatus.CANCELLED == "cancelled"
    assert PaymentStatus.REFUNDED == "refunded"
    assert PaymentStatus.PARTIALLY_REFUNDED == "partially_refunded"
    # Legacy alias maps to captured
    assert PaymentStatus.PAID == PaymentStatus.CAPTURED
    assert PaymentStatus.PAID.value == "captured"


def test_verify_payment_signature_known_hmac() -> None:
    """Razorpay payment signature = HMAC_SHA256(order_id|payment_id, secret)."""
    order_id = "order_TestOrder123"
    payment_id = "pay_TestPayment456"
    secret = "test_secret_key"
    message = f"{order_id}|{payment_id}".encode()
    signature = hmac.new(secret.encode(), message, hashlib.sha256).hexdigest()

    mock_utility = MagicMock()

    def _verify(params: dict) -> None:
        expected = hmac.new(
            secret.encode(),
            f"{params['razorpay_order_id']}|{params['razorpay_payment_id']}".encode(),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(expected, params["razorpay_signature"]):
            raise ValueError("Invalid signature")

    mock_utility.verify_payment_signature.side_effect = _verify
    mock_client = MagicMock()
    mock_client.utility = mock_utility

    rz = RazorpayClient()
    rz._client = mock_client

    assert rz.verify_payment_signature(
        razorpay_order_id=order_id,
        razorpay_payment_id=payment_id,
        razorpay_signature=signature,
    )
    assert not rz.verify_payment_signature(
        razorpay_order_id=order_id,
        razorpay_payment_id=payment_id,
        razorpay_signature="deadbeef",
    )


def test_idempotent_fulfill_skips_second_capture() -> None:
    db = MagicMock()
    svc = PaymentFulfillmentService(db)

    order = Order(
        id=uuid.uuid4(),
        order_number="ORD-20260713-000001",
        customer_id=uuid.uuid4(),
        status=OrderStatus.CONFIRMED,
        payment_status=PaymentStatus.CAPTURED,
        subtotal=Decimal("100"),
        shipping_amount=Decimal("0"),
        tax_amount=Decimal("18"),
        discount_amount=Decimal("0"),
        total=Decimal("118"),
        currency="INR",
        item_count=1,
        invoice_number="INV-20260713-000001",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    payment = Payment(
        id=uuid.uuid4(),
        order_id=order.id,
        amount=Decimal("118"),
        currency="INR",
        status=PaymentStatus.CAPTURED,
        provider="razorpay",
        paid_at=datetime.now(UTC),
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    payment.order = order

    with (
        patch.object(svc, "inventory_commit") as inv,
        patch.object(svc, "_clear_cart") as clear,
        patch.object(svc, "_notify_confirmation") as notify,
    ):
        out_order, out_payment, gst = svc.fulfill(payment, commit=False)
        inv.commit_sale.assert_not_called()
        clear.assert_not_called()
        notify.assert_not_called()
        assert out_payment.status == PaymentStatus.CAPTURED
        assert gst["gst_amount"] >= Decimal("0")


def test_create_checkout_mocks_razorpay() -> None:
    from app.schemas.payments import CreatePaymentOrderRequest
    from app.services.payments.payment_service import PaymentService

    db = MagicMock()
    mock_rz = MagicMock()
    mock_rz.create_order.return_value = {
        "id": "order_RazorpayMock1",
        "amount": 11800,
        "currency": "INR",
    }

    customer = MagicMock()
    customer.id = uuid.uuid4()
    customer.user_id = uuid.uuid4()
    customer.first_name = "Ada"
    customer.last_name = "Lovelace"
    customer.email = "ada@example.com"
    customer.phone = "9999999999"

    cart = MagicMock()
    cart.items = []
    summary = MagicMock()
    summary.item_count = 1
    summary.validation_messages = []
    summary.subtotal = Decimal("100")
    summary.shipping = Decimal("0")
    summary.gst = Decimal("18")
    summary.discount = Decimal("0")
    summary.grand_total = Decimal("118")
    summary.currency = "INR"

    shipping = MagicMock()
    shipping.id = uuid.uuid4()

    svc = PaymentService(db, razorpay=mock_rz)
    svc.carts.get_by_customer_id = MagicMock(return_value=cart)
    svc.cart_service.build_summary = MagicMock(return_value=summary)
    svc.address_validator.get_owned = MagicMock(return_value=shipping)
    svc.cart_validator.validate_stock = MagicMock()
    svc.orders.next_daily_sequence = MagicMock(return_value=1)
    svc.orders.add = MagicMock()
    svc.reservations.reserve = MagicMock()
    svc.status_history.add = MagicMock()
    svc.timelines.add = MagicMock()
    svc.payments.add = MagicMock()

    created_payment_id = uuid.uuid4()
    order_id = uuid.uuid4()

    def _add_payment(p: Payment) -> Payment:
        p.id = created_payment_id
        p.order_id = order_id
        p.created_at = datetime.now(UTC)
        p.updated_at = datetime.now(UTC)
        return p

    svc.payments.add.side_effect = _add_payment

    def _get_payment(pid: uuid.UUID) -> Payment:
        return Payment(
            id=pid,
            order_id=order_id,
            amount=Decimal("118"),
            currency="INR",
            status=PaymentStatus.PENDING,
            provider="razorpay",
            provider_order_id="order_RazorpayMock1",
            created_at=datetime.now(UTC),
            updated_at=datetime.now(UTC),
        )

    svc.payments.get_by_id = MagicMock(side_effect=_get_payment)
    svc.payments.get_by_idempotency_key = MagicMock(return_value=None)

    with (
        patch("app.services.payments.payment_service.settings") as mock_settings,
        patch("app.services.customer.address_service.AddressService.to_snapshot", return_value={}),
        patch("app.models.order.order_item.OrderItem"),
    ):
        mock_settings.require_razorpay_keys.return_value = ("rzp_test_key", "secret")
        mock_settings.payment_currency = "INR"
        mock_settings.default_currency = "INR"
        mock_settings.payment_provider = "razorpay"

        # Build a cart item so the loop runs once
        item = MagicMock()
        item.is_deleted = False
        item.product_id = uuid.uuid4()
        item.quantity = 1
        item.unit_price = Decimal("100")
        item.product = MagicMock(name="Serum", sku="SKU1", thumbnail_url=None)
        item.product.name = "Serum"
        item.product.sku = "SKU1"
        item.product.thumbnail_url = None
        cart.items = [item]

        payload = CreatePaymentOrderRequest(shipping_address_id=shipping.id)
        result = svc.create_checkout(customer, payload, actor_id=customer.user_id)

    assert result.key == "rzp_test_key"
    assert result.amount == 11800
    assert result.currency == "INR"
    assert result.order_id == "order_RazorpayMock1"
    assert result.payment_id == created_payment_id
    mock_rz.create_order.assert_called_once()
    call_kwargs = mock_rz.create_order.call_args.kwargs
    assert call_kwargs["amount_paise"] == 11800
    assert call_kwargs["currency"] == "INR"


def test_verify_idempotent_when_already_captured() -> None:
    from app.schemas.payments import VerifyPaymentRequest
    from app.services.payments.payment_service import PaymentService

    db = MagicMock()
    mock_rz = MagicMock()
    svc = PaymentService(db, razorpay=mock_rz)

    customer = MagicMock()
    customer.id = uuid.uuid4()

    order = Order(
        id=uuid.uuid4(),
        order_number="ORD-1",
        customer_id=customer.id,
        status=OrderStatus.CONFIRMED,
        payment_status=PaymentStatus.CAPTURED,
        subtotal=Decimal("100"),
        shipping_amount=Decimal("0"),
        tax_amount=Decimal("18"),
        discount_amount=Decimal("0"),
        total=Decimal("118"),
        currency="INR",
        item_count=1,
        invoice_number="INV-1",
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
        items=[],
    )
    payment = Payment(
        id=uuid.uuid4(),
        order_id=order.id,
        amount=Decimal("118"),
        currency="INR",
        status=PaymentStatus.CAPTURED,
        provider="razorpay",
        provider_order_id="order_x",
        provider_payment_id="pay_x",
        paid_at=datetime.now(UTC),
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    payment.order = order

    svc.payments.get_by_id = MagicMock(return_value=payment)
    mock_rz.verify_payment_signature = MagicMock()

    with patch("app.services.payments.payment_service.settings") as mock_settings:
        mock_settings.require_razorpay_keys.return_value = ("k", "s")
        result = svc.verify(
            customer,
            VerifyPaymentRequest(
                razorpay_payment_id="pay_x",
                razorpay_order_id="order_x",
                razorpay_signature="sig",
                payment_id=payment.id,
            ),
        )

    assert result.already_captured is True
    mock_rz.verify_payment_signature.assert_not_called()


def test_webhook_signature_fallback_hmac() -> None:
    secret = "whsec_dev_change_me_phase14"
    body = b'{"event":"payment.captured","id":"evt_1"}'
    signature = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()

    mock_settings = MagicMock()
    mock_settings.require_razorpay_webhook_secret.return_value = secret
    mock_settings.require_razorpay_keys.return_value = ("k", "s")

    rz = RazorpayClient(mock_settings)
    mock_client = MagicMock()
    mock_client.utility.verify_webhook_signature.side_effect = ValueError("fail")
    rz._client = mock_client

    assert rz.verify_webhook_signature(body, signature)
    assert not rz.verify_webhook_signature(body, "bad")


def test_payments_router_registered(client) -> None:
    # OpenAPI should list payment paths
    spec = client.get("/api/openapi.json").json()
    paths = spec.get("paths", {})
    assert "/api/v1/payments/create-order" in paths
    assert "/api/v1/payments/verify" in paths
    assert "/api/v1/payments/webhook" in paths
