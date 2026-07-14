"""Analytics services."""

from __future__ import annotations

from datetime import date
from decimal import Decimal
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.customer.customer import Customer
from app.models.enums import OrderStatus
from app.models.inventory.inventory import Inventory
from app.models.order.order import Order
from app.models.system.search_query_log import SearchQueryLog
from app.services.base import BaseService
from app.services.reports.report_service import ReportService, _range_bounds


class DashboardAnalyticsService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.reports = ReportService(db)

    def get(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        base = self.reports.dashboard(date_from=date_from, date_to=date_to)
        filters = self.reports._order_filters(date_from, date_to)
        cancelled = int(
            self.db.scalar(
                select(func.count())
                .select_from(Order)
                .where(*filters, Order.status == OrderStatus.CANCELLED)
            )
            or 0
        )
        base["cancelled_orders"] = cancelled
        return base


class SalesAnalyticsService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.reports = ReportService(db)

    def get(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        sales = self.reports.sales(date_from=date_from, date_to=date_to)
        revenue = self.reports.revenue(date_from=date_from, date_to=date_to)
        return {**sales, **revenue}


class InventoryAnalyticsService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)

    def get(self) -> dict[str, Any]:
        stock_value = self.db.scalar(
            select(func.coalesce(func.sum(Inventory.stock), 0)).where(
                Inventory.is_deleted.is_(False)
            )
        )
        reserved = self.db.scalar(
            select(func.coalesce(func.sum(Inventory.reserved), 0)).where(
                Inventory.is_deleted.is_(False)
            )
        )
        return {
            **ReportService(self.db).inventory(),
            "units_on_hand": int(stock_value or 0),
            "units_reserved": int(reserved or 0),
        }


class CustomerAnalyticsService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)

    def get(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        customers = ReportService(self.db).customers(date_from=date_from, date_to=date_to)
        start, end = _range_bounds(date_from, date_to)
        search_filters = [SearchQueryLog.is_deleted.is_(False)]
        if start is not None:
            search_filters.append(SearchQueryLog.searched_at >= start)
        if end is not None:
            search_filters.append(SearchQueryLog.searched_at <= end)
        top_searches = self.db.execute(
            select(SearchQueryLog.query, func.count(SearchQueryLog.id))
            .where(*search_filters)
            .group_by(SearchQueryLog.query)
            .order_by(func.count(SearchQueryLog.id).desc())
            .limit(20)
        ).all()
        avg_orders = self.db.scalar(
            select(func.coalesce(func.avg(Customer.total_orders), 0)).where(
                Customer.is_deleted.is_(False)
            )
        )
        return {
            **customers,
            "avg_orders_per_customer": Decimal(str(avg_orders or 0)).quantize(
                Decimal("0.01")
            ),
            "top_searches": [{"query": q, "count": int(c)} for q, c in top_searches],
        }
