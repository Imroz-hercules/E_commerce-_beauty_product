"""Payment API routes — Razorpay checkout, verify, webhook, status."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Header, Request, status

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.exceptions.base import UnauthorizedException
from app.schemas.common import APIResponse
from app.schemas.payments import (
    CreatePaymentOrderRequest,
    CreatePaymentOrderResponse,
    PaymentSummary,
    VerifyPaymentRequest,
    VerifyPaymentResponse,
)
from app.services.payments.payment_service import PaymentService
from app.services.payments.webhook_service import WebhookService

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.post(
    "/create-order",
    response_model=APIResponse[CreatePaymentOrderResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_payment_order(
    payload: CreatePaymentOrderRequest,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[CreatePaymentOrderResponse]:
    """Start Razorpay checkout. Prefer this over POST /orders for paid checkout."""
    data = PaymentService(db).create_checkout(
        customer, payload, actor_id=customer.user_id
    )
    return success_response(data, message="Checkout order created")


@router.post("/verify", response_model=APIResponse[VerifyPaymentResponse])
def verify_payment(
    payload: VerifyPaymentRequest,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[VerifyPaymentResponse]:
    data = PaymentService(db).verify(
        customer, payload, actor_id=customer.user_id
    )
    message = (
        "Payment already captured"
        if data.already_captured
        else "Payment verified successfully"
    )
    return success_response(data, message=message)


@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    db: DbSession,
    x_razorpay_signature: Annotated[str | None, Header()] = None,
) -> dict:
    """Razorpay webhook — signature verification only (no JWT)."""
    body = await request.body()
    try:
        result = WebhookService(db).handle(body, x_razorpay_signature)
    except UnauthorizedException:
        # Spec: 400 if bad signature
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid webhook signature") from None
    return result


@router.get("/{payment_id}", response_model=APIResponse[PaymentSummary])
def get_payment(
    payment_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[PaymentSummary]:
    data = PaymentService(db).get_payment(customer, payment_id)
    return success_response(data, message="Payment fetched successfully")
