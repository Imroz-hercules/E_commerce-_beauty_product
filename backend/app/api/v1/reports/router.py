"""Reports API routes."""

from __future__ import annotations

from datetime import date
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.security.permissions import Permission
from app.services.reports.report_service import ReportService

router = APIRouter(prefix="/reports", tags=["Reports"])

ExportFormat = Literal["csv", "xlsx", "pdf"]
ExportQuery = Annotated[ExportFormat | None, Query()]


def _maybe_export(
    *,
    export: ExportFormat | None,
    report_name: str,
    data: dict[str, Any],
    service: ReportService,
):
    if export is None:
        return success_response(data, message=f"{report_name} report fetched successfully")
    if export == "pdf":
        return success_response(
            {"detail": "PDF export coming in Phase 14"},
            message="PDF export placeholder",
        )
    if export == "xlsx":
        content = service.export_xlsx(report_name, data)
        media = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        filename = f"{report_name}.xlsx"
    else:
        content = service.export_csv(report_name, data)
        media = "text/csv"
        filename = f"{report_name}.csv"
    return StreamingResponse(
        iter([content]),
        media_type=media,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/order-list")
def report_order_list(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ORDERS_READ))],
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    status: str | None = None,
    search: str | None = None,
):
    service = ReportService(db)
    data, pagination = service.list_orders_admin(
        page=page, page_size=page_size, status=status, search=search
    )
    return success_response(
        data, message="Orders fetched successfully", pagination=pagination
    )


@router.get("/dashboard")
def report_dashboard(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.dashboard(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="dashboard", data=data, service=service)


@router.get("/sales")
def report_sales(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.sales(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="sales", data=data, service=service)


@router.get("/orders")
def report_orders(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.orders(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="orders", data=data, service=service)


@router.get("/customers")
def report_customers(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.customers(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="customers", data=data, service=service)


@router.get("/products")
def report_products(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.products(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="products", data=data, service=service)


@router.get("/inventory")
def report_inventory(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.inventory()
    return _maybe_export(export=export, report_name="inventory", data=data, service=service)


@router.get("/revenue")
def report_revenue(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.REPORTS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
    export: ExportQuery = None,
):
    service = ReportService(db)
    data = service.revenue(date_from=date_from, date_to=date_to)
    return _maybe_export(export=export, report_name="revenue", data=data, service=service)
