"""Smart Billing API routes — POS, Quick Payment, History, Returns."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.billing import (
    BillingHistoryParams,
    CustomerSearchResult,
    HistoryResponse,
    InvoiceResponse,
    PaymentStatusResponse,
    PosCashSaleRequest,
    PosUpiQrRequest,
    ProductSearchResult,
    QrPaymentResponse,
    QuickPaymentRequest,
    ReturnCreateRequest,
    SaleResponse,
)
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.billing.billing_service import BillingService

router = APIRouter(prefix="/admin/billing", tags=["Billing"])


@router.get(
    "/products/search",
    response_model=APIResponse[list[ProductSearchResult]],
)
def search_products(
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_POS))],
    q: Annotated[str, Query(description="Search by barcode, SKU, or name")] = "",
    limit: Annotated[int, Query(ge=1, le=100)] = 24,
) -> APIResponse[list[ProductSearchResult]]:
    """Search products for POS."""
    data = BillingService(db).search_products(q, limit=limit)
    return success_response(data, message="Products found")


@router.get(
    "/customers/search",
    response_model=APIResponse[list[CustomerSearchResult]],
)
def search_customers(
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_POS))],
    q: Annotated[str, Query(description="Search by phone, name, email, or CUS number")] = "",
    limit: Annotated[int, Query(ge=1, le=20)] = 10,
) -> APIResponse[list[CustomerSearchResult]]:
    """Search customers for POS / Quick Payment."""
    rows = BillingService(db).search_customers(q, limit=limit)
    data = [
        CustomerSearchResult(
            id=c.id,
            customer_number=c.customer_number,
            first_name=c.first_name,
            last_name=c.last_name,
            email=c.email,
            phone=c.phone,
        )
        for c in rows
    ]
    return success_response(data, message="Customers found")


@router.post(
    "/pos/sales",
    response_model=APIResponse[SaleResponse],
    status_code=status.HTTP_201_CREATED,
)
def complete_pos_cash_sale(
    payload: PosCashSaleRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.BILLING_POS))],
) -> APIResponse[SaleResponse]:
    """Complete POS cash sale immediately."""
    data = BillingService(db).complete_pos_cash_sale(payload, cashier_id=user.id)
    return success_response(data, message="Sale completed successfully")


@router.post(
    "/pos/upi/qr",
    response_model=APIResponse[QrPaymentResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_pos_upi_qr(
    payload: PosUpiQrRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.BILLING_POS))],
) -> APIResponse[QrPaymentResponse]:
    """Create POS UPI QR payment."""
    data = BillingService(db).create_pos_upi_qr(payload, cashier_id=user.id)
    return success_response(data, message="QR generated successfully")


@router.post(
    "/quick",
    response_model=APIResponse[SaleResponse | QrPaymentResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_quick_payment(
    payload: QuickPaymentRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.BILLING_QUICK))],
) -> APIResponse[SaleResponse | QrPaymentResponse]:
    """Quick payment: cash immediate or UPI QR."""
    billing = BillingService(db)
    if payload.payment_mode.value == "cash":
        data = billing.complete_quick_payment(payload, cashier_id=user.id)
    else:
        data = billing.create_quick_upi(payload, cashier_id=user.id)
    return success_response(data, message="Quick payment created")


@router.get(
    "/payments/{payment_id}/status",
    response_model=APIResponse[PaymentStatusResponse],
)
def get_payment_status(
    payment_id: uuid.UUID,
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_HISTORY))] = None,
) -> APIResponse[PaymentStatusResponse]:
    """Poll payment status."""
    data = BillingService(db).get_payment_status(payment_id)
    return success_response(data, message="Payment status retrieved")


@router.post(
    "/payments/{payment_id}/cancel",
    response_model=APIResponse[None],
)
def cancel_pending_payment(
    payment_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.BILLING_CANCEL))],
) -> APIResponse[None]:
    """Cancel pending UPI payment."""
    BillingService(db).cancel_pending_payment(payment_id, cashier_id=user.id)
    return success_response(message="Payment cancelled successfully")


@router.get(
    "/history",
    response_model=APIResponse[HistoryResponse],
)
def list_billing_history(
    db: DbSession,
    params: Annotated[BillingHistoryParams, Depends()],
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_HISTORY))] = None,
) -> APIResponse[HistoryResponse]:
    """Unified sales history: POS + Quick + Online."""
    data = BillingService(db).list_history(params)
    return success_response(data, message="Sales history retrieved")


@router.get(
    "/invoices/{order_id}",
    response_model=APIResponse[InvoiceResponse],
)
def get_invoice(
    order_id: uuid.UUID,
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_PRINT))] = None,
) -> APIResponse[InvoiceResponse]:
    """Get full invoice/receipt."""
    data = BillingService(db).get_invoice(order_id)
    return success_response(data, message="Invoice retrieved")


@router.post(
    "/returns",
    response_model=APIResponse[dict],
    status_code=status.HTTP_201_CREATED,
)
def create_return(
    payload: ReturnCreateRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.BILLING_RETURN))],
) -> APIResponse[dict]:
    """Create return + restock + refund."""
    data = BillingService(db).create_return(payload, actor_id=user.id)
    return success_response(data, message="Return created successfully")


@router.get("/returns", response_model=APIResponse[list[dict]])
def list_returns(
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_RETURN))] = None,
) -> APIResponse[list[dict]]:
    data = BillingService(db).list_returns()
    return success_response(data, message="Returns retrieved")


@router.get("/returns/{return_id}", response_model=APIResponse[dict])
def get_return(
    return_id: uuid.UUID,
    db: DbSession,
    _user: Annotated[User, Depends(require_permission(Permission.BILLING_RETURN))] = None,
) -> APIResponse[dict]:
    data = BillingService(db).get_return(return_id)
    return success_response(data, message="Return retrieved")
