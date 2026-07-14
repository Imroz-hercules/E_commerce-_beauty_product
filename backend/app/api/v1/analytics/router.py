"""Analytics API routes."""

from __future__ import annotations

from datetime import date
from typing import Annotated, Any

from fastapi import APIRouter, Depends

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.analytics.analytics_service import (
    CustomerAnalyticsService,
    DashboardAnalyticsService,
    InventoryAnalyticsService,
    SalesAnalyticsService,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=APIResponse[dict[str, Any]])
def analytics_dashboard(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ANALYTICS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
) -> APIResponse[dict[str, Any]]:
    data = DashboardAnalyticsService(db).get(date_from=date_from, date_to=date_to)
    return success_response(data, message="Dashboard analytics fetched successfully")


@router.get("/sales", response_model=APIResponse[dict[str, Any]])
def analytics_sales(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ANALYTICS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
) -> APIResponse[dict[str, Any]]:
    data = SalesAnalyticsService(db).get(date_from=date_from, date_to=date_to)
    return success_response(data, message="Sales analytics fetched successfully")


@router.get("/inventory", response_model=APIResponse[dict[str, Any]])
def analytics_inventory(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ANALYTICS_READ))],
) -> APIResponse[dict[str, Any]]:
    data = InventoryAnalyticsService(db).get()
    return success_response(data, message="Inventory analytics fetched successfully")


@router.get("/customers", response_model=APIResponse[dict[str, Any]])
def analytics_customers(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ANALYTICS_READ))],
    date_from: date | None = None,
    date_to: date | None = None,
) -> APIResponse[dict[str, Any]]:
    data = CustomerAnalyticsService(db).get(date_from=date_from, date_to=date_to)
    return success_response(data, message="Customer analytics fetched successfully")
