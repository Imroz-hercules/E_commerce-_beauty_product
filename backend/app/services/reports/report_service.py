"""Report aggregation services."""

from __future__ import annotations

import csv
import io
from datetime import UTC, date, datetime, time
from decimal import Decimal
from typing import Any

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.catalog.product import Product
from app.models.customer.customer import Customer
from app.models.enums import OrderStatus
from app.models.inventory.inventory import Inventory
from app.models.order.order import Order
from app.models.order.order_item import OrderItem
from app.schemas.common import PaginationMeta, build_pagination
from app.services.base import BaseService


def _range_bounds(
    date_from: date | None, date_to: date | None
) -> tuple[datetime | None, datetime | None]:
    start = (
        datetime.combine(date_from, time.min, tzinfo=UTC) if date_from else None
    )
    end = datetime.combine(date_to, time.max, tzinfo=UTC) if date_to else None
    return start, end


def _money(value: Any) -> float:
    return float(Decimal(str(value or 0)).quantize(Decimal("0.01")))


def _order_brief(order: Order) -> dict[str, Any]:
    customer = order.customer
    customer_name = (
        f"{customer.first_name} {customer.last_name}".strip() if customer else "Customer"
    )
    return {
        "id": str(order.id),
        "order_number": order.order_number,
        "customer_id": str(order.customer_id),
        "customer_name": customer_name,
        "customer_email": customer.email if customer else "",
        "status": order.status.value if hasattr(order.status, "value") else str(order.status),
        "payment_status": (
            order.payment_status.value
            if hasattr(order.payment_status, "value")
            else str(order.payment_status)
        ),
        "total": _money(order.total),
        "currency": order.currency or "INR",
        "item_count": int(order.item_count or 0),
        "created_at": order.created_at.isoformat() if order.created_at else None,
        "updated_at": order.updated_at.isoformat() if order.updated_at else None,
    }


class ReportService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)

    def _order_filters(self, date_from: date | None, date_to: date | None):
        filters = [Order.is_deleted.is_(False)]
        start, end = _range_bounds(date_from, date_to)
        if start is not None:
            filters.append(Order.created_at >= start)
        if end is not None:
            filters.append(Order.created_at <= end)
        return filters

    def dashboard(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = self._order_filters(date_from, date_to)
        order_count = int(
            self.db.scalar(select(func.count()).select_from(Order).where(*filters)) or 0
        )
        revenue = self.db.scalar(
            select(func.coalesce(func.sum(Order.total), 0)).where(*filters)
        )
        customers = int(
            self.db.scalar(
                select(func.count()).select_from(Customer).where(Customer.is_deleted.is_(False))
            )
            or 0
        )
        products = int(
            self.db.scalar(
                select(func.count()).select_from(Product).where(Product.is_deleted.is_(False))
            )
            or 0
        )
        low_stock = int(
            self.db.scalar(
                select(func.count())
                .select_from(Inventory)
                .where(
                    Inventory.is_deleted.is_(False),
                    Inventory.available > 0,
                    Inventory.available <= Inventory.low_stock_threshold,
                )
            )
            or 0
        )
        cancelled = int(
            self.db.scalar(
                select(func.count())
                .select_from(Order)
                .where(*filters, Order.status == OrderStatus.CANCELLED)
            )
            or 0
        )

        sales = self.sales(date_from=date_from, date_to=date_to)
        orders_meta = self.orders(date_from=date_from, date_to=date_to)
        series = sales.get("series") or []

        revenue_series = [
            {
                "label": str(row.get("day") or ""),
                "value": float(row.get("revenue") or 0),
            }
            for row in series
            if row.get("day")
        ]
        sales_series = [
            {
                "label": str(row.get("day") or ""),
                "value": int(row.get("orders") or 0),
            }
            for row in series
            if row.get("day")
        ]
        order_status = [
            {"name": str(status).replace("_", " "), "value": int(count)}
            for status, count in (orders_meta.get("by_status") or {}).items()
        ]

        recent_rows = self.db.scalars(
            select(Order)
            .where(Order.is_deleted.is_(False))
            .options(selectinload(Order.customer))
            .order_by(Order.created_at.desc())
            .limit(8)
        ).all()

        return {
            "orders": order_count,
            "revenue": _money(revenue),
            "customers": customers,
            "products": products,
            "low_stock_skus": low_stock,
            "cancelled_orders": cancelled,
            "currency": "INR",
            "revenue_series": revenue_series,
            "sales_series": sales_series,
            "order_status": order_status,
            "recent_orders": [_order_brief(order) for order in recent_rows],
        }

    def list_orders_admin(
        self,
        *,
        page: int = 1,
        page_size: int = 50,
        status: str | None = None,
        search: str | None = None,
    ) -> tuple[list[dict[str, Any]], PaginationMeta]:
        filters = [Order.is_deleted.is_(False)]
        if status:
            try:
                filters.append(Order.status == OrderStatus(status.lower()))
            except ValueError:
                pass

        statement = (
            select(Order)
            .join(Customer, Customer.id == Order.customer_id)
            .where(*filters)
            .options(selectinload(Order.customer), selectinload(Order.items))
        )
        if search:
            term = f"%{search.strip().lower()}%"
            statement = statement.where(
                or_(
                    func.lower(Order.order_number).like(term),
                    func.lower(Customer.email).like(term),
                    func.lower(Customer.first_name).like(term),
                    func.lower(Customer.last_name).like(term),
                )
            )

        total = int(
            self.db.scalar(select(func.count()).select_from(statement.subquery())) or 0
        )
        rows = list(
            self.db.scalars(
                statement.order_by(Order.created_at.desc())
                .offset((page - 1) * page_size)
                .limit(page_size)
            )
            .unique()
            .all()
        )
        return (
            [_order_brief(order) for order in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def sales(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = self._order_filters(date_from, date_to)
        filters.append(Order.status != OrderStatus.CANCELLED)
        rows = self.db.execute(
            select(
                func.date_trunc("day", Order.created_at).label("day"),
                func.count(Order.id),
                func.coalesce(func.sum(Order.total), 0),
            )
            .where(*filters)
            .group_by("day")
            .order_by("day")
        ).all()
        return {
            "series": [
                {
                    "day": r[0].date().isoformat() if r[0] else None,
                    "orders": int(r[1]),
                    "revenue": Decimal(str(r[2])).quantize(Decimal("0.01")),
                }
                for r in rows
            ]
        }

    def orders(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = self._order_filters(date_from, date_to)
        by_status = self.db.execute(
            select(Order.status, func.count(Order.id)).where(*filters).group_by(Order.status)
        ).all()
        return {
            "by_status": {str(s.value if hasattr(s, "value") else s): int(c) for s, c in by_status}
        }

    def customers(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = [Customer.is_deleted.is_(False)]
        start, end = _range_bounds(date_from, date_to)
        if start is not None:
            filters.append(Customer.created_at >= start)
        if end is not None:
            filters.append(Customer.created_at <= end)
        total = int(
            self.db.scalar(select(func.count()).select_from(Customer).where(*filters)) or 0
        )
        return {"new_customers": total}

    def products(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = [OrderItem.is_deleted.is_(False)]
        start, end = _range_bounds(date_from, date_to)
        if start is not None or end is not None:
            order_ids = select(Order.id).where(*self._order_filters(date_from, date_to))
            filters.append(OrderItem.order_id.in_(order_ids))
        rows = self.db.execute(
            select(
                OrderItem.product_id,
                OrderItem.product_name,
                func.sum(OrderItem.quantity),
                func.coalesce(func.sum(OrderItem.line_total), 0),
            )
            .where(*filters)
            .group_by(OrderItem.product_id, OrderItem.product_name)
            .order_by(func.sum(OrderItem.quantity).desc())
            .limit(50)
        ).all()
        return {
            "top_products": [
                {
                    "product_id": str(r[0]) if r[0] else None,
                    "name": r[1],
                    "quantity": int(r[2] or 0),
                    "revenue": Decimal(str(r[3])).quantize(Decimal("0.01")),
                }
                for r in rows
            ]
        }

    def inventory(self) -> dict[str, Any]:
        total = int(
            self.db.scalar(
                select(func.count()).select_from(Inventory).where(Inventory.is_deleted.is_(False))
            )
            or 0
        )
        low = int(
            self.db.scalar(
                select(func.count())
                .select_from(Inventory)
                .where(
                    Inventory.is_deleted.is_(False),
                    Inventory.available > 0,
                    Inventory.available <= Inventory.low_stock_threshold,
                )
            )
            or 0
        )
        out = int(
            self.db.scalar(
                select(func.count())
                .select_from(Inventory)
                .where(Inventory.is_deleted.is_(False), Inventory.available <= 0)
            )
            or 0
        )
        return {"total_skus": total, "low_stock": low, "out_of_stock": out}

    def revenue(
        self, *, date_from: date | None = None, date_to: date | None = None
    ) -> dict[str, Any]:
        filters = self._order_filters(date_from, date_to)
        filters.append(Order.status != OrderStatus.CANCELLED)
        gross = self.db.scalar(
            select(func.coalesce(func.sum(Order.total), 0)).where(*filters)
        )
        discount = self.db.scalar(
            select(func.coalesce(func.sum(Order.discount_amount), 0)).where(*filters)
        )
        tax = self.db.scalar(
            select(func.coalesce(func.sum(Order.tax_amount), 0)).where(*filters)
        )
        return {
            "gross_revenue": Decimal(str(gross or 0)).quantize(Decimal("0.01")),
            "discounts": Decimal(str(discount or 0)).quantize(Decimal("0.01")),
            "tax": Decimal(str(tax or 0)).quantize(Decimal("0.01")),
        }

    def export_csv(self, report_name: str, data: dict[str, Any]) -> bytes:
        buffer = io.StringIO()
        writer = csv.writer(buffer)
        writer.writerow(["report", report_name])
        for key, value in data.items():
            if isinstance(value, list):
                writer.writerow([key])
                if value and isinstance(value[0], dict):
                    headers = list(value[0].keys())
                    writer.writerow(headers)
                    for row in value:
                        writer.writerow([row.get(h) for h in headers])
                else:
                    writer.writerow([value])
            elif isinstance(value, dict):
                writer.writerow([key])
                for k, v in value.items():
                    writer.writerow([k, v])
            else:
                writer.writerow([key, value])
        return buffer.getvalue().encode("utf-8")

    def export_xlsx(self, report_name: str, data: dict[str, Any]) -> bytes:
        return self.export_csv(report_name, data)
