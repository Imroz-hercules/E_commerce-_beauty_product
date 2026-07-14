"""Customer order API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api import success_response
from app.dependencies import CurrentActiveUser, CurrentCustomer, DbSession
from app.repositories.customer.customer_repository import CustomerRepository
from app.schemas.common import APIResponse
from app.schemas.customer.order import (
    InvoiceResponse,
    OrderCreate,
    OrderResponse,
    OrderTimelineResponse,
)
from app.schemas.payments import RefundRequest, RefundResponse
from app.services.customer.order_service import OrderService
from app.services.payments.payment_service import PaymentService

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=APIResponse[list[OrderResponse]])
def list_orders(
    customer: CurrentCustomer,
    db: DbSession,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> APIResponse[list[OrderResponse]]:
    data, pagination = OrderService(db).list_orders(
        customer, page=page, page_size=page_size
    )
    return success_response(
        data, message="Orders fetched successfully", pagination=pagination
    )


@router.post(
    "",
    response_model=APIResponse[OrderResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_order(
    payload: OrderCreate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[OrderResponse]:
    """Legacy Phase 12 place-order (reserves + clears cart). Prefer POST /payments/create-order."""
    data = OrderService(db).create_order(
        customer, payload, actor_id=customer.user_id
    )
    return success_response(data, message="Order created successfully")


@router.get("/{order_id}", response_model=APIResponse[OrderResponse])
def get_order(
    order_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[OrderResponse]:
    data = OrderService(db).get_order(customer, order_id)
    return success_response(data, message="Order fetched successfully")


@router.patch("/{order_id}/cancel", response_model=APIResponse[OrderResponse])
def cancel_order(
    order_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[OrderResponse]:
    data = OrderService(db).cancel(customer, order_id, actor_id=customer.user_id)
    return success_response(data, message="Order cancelled successfully")


@router.get("/{order_id}/timeline", response_model=APIResponse[OrderTimelineResponse])
def order_timeline(
    order_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[OrderTimelineResponse]:
    data = OrderService(db).timeline(customer, order_id)
    return success_response(data, message="Order timeline fetched successfully")


@router.get("/{order_id}/invoice", response_model=APIResponse[InvoiceResponse])
def order_invoice(
    order_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[InvoiceResponse]:
    data = OrderService(db).invoice(customer, order_id)
    return success_response(data, message="Invoice fetched successfully")


@router.post("/{order_id}/refund", response_model=APIResponse[RefundResponse])
def refund_order(
    order_id: uuid.UUID,
    payload: RefundRequest,
    user: CurrentActiveUser,
    db: DbSession,
) -> APIResponse[RefundResponse]:
    """Admin/support or order owner — Razorpay refund."""
    customer = CustomerRepository(db).get_by_user_id(user.id)
    data = PaymentService(db).refund(
        order_id, payload, user=user, customer=customer
    )
    return success_response(data, message="Refund processed successfully")
