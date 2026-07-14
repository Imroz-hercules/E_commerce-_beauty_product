"""Order repository."""

from __future__ import annotations

import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.order.order import Order
from app.models.order.order_item import OrderItem
from app.models.order.order_status_history import OrderStatusHistory
from app.models.order.order_timeline import OrderTimeline
from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository[Order]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Order)

    def _detail_options(self):
        return (
            selectinload(Order.items),
            selectinload(Order.status_history),
            selectinload(Order.timeline_events),
            selectinload(Order.payments),
        )

    def get_by_id(
        self,
        order_id: uuid.UUID,
        *,
        customer_id: uuid.UUID | None = None,
        with_details: bool = True,
    ) -> Order | None:
        statement = select(Order).where(
            Order.id == order_id,
            Order.is_deleted.is_(False),
        )
        if customer_id is not None:
            statement = statement.where(Order.customer_id == customer_id)
        if with_details:
            statement = statement.options(*self._detail_options())
        return self.db.scalars(statement).first()

    def list_for_customer(
        self,
        customer_id: uuid.UUID,
        *,
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[list[Order], int]:
        filters = (
            Order.customer_id == customer_id,
            Order.is_deleted.is_(False),
        )
        total = int(
            self.db.scalar(select(func.count()).select_from(Order).where(*filters)) or 0
        )
        statement = (
            select(Order)
            .where(*filters)
            .options(*self._detail_options())
            .order_by(Order.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).all()), total

    def recent_for_customer(self, customer_id: uuid.UUID, *, limit: int = 5) -> list[Order]:
        statement = (
            select(Order)
            .where(Order.customer_id == customer_id, Order.is_deleted.is_(False))
            .options(selectinload(Order.items))
            .order_by(Order.created_at.desc())
            .limit(limit)
        )
        return list(self.db.scalars(statement).all())

    def next_daily_sequence(self, prefix: str, column, day: date | None = None) -> int:
        """Next sequential number for ORD-/INV-YYYYMMDD-###### on the given column."""
        day = day or date.today()
        day_prefix = f"{prefix}-{day.strftime('%Y%m%d')}-"
        statement = select(func.max(column)).where(column.like(f"{day_prefix}%"))
        max_value = self.db.scalars(statement).first()
        if not max_value:
            return 1
        try:
            return int(str(max_value).split("-")[-1]) + 1
        except (ValueError, IndexError):
            return 1

    def has_delivered_product(
        self, customer_id: uuid.UUID, product_id: uuid.UUID
    ) -> bool:
        from app.models.enums import OrderStatus

        statement = (
            select(Order.id)
            .join(OrderItem, OrderItem.order_id == Order.id)
            .where(
                Order.customer_id == customer_id,
                Order.is_deleted.is_(False),
                Order.status == OrderStatus.DELIVERED,
                OrderItem.product_id == product_id,
                OrderItem.is_deleted.is_(False),
            )
            .limit(1)
        )
        return self.db.scalars(statement).first() is not None

    def has_returned_product(
        self, customer_id: uuid.UUID, product_id: uuid.UUID
    ) -> bool:
        from app.models.enums import OrderStatus

        statement = (
            select(Order.id)
            .join(OrderItem, OrderItem.order_id == Order.id)
            .where(
                Order.customer_id == customer_id,
                Order.is_deleted.is_(False),
                Order.status == OrderStatus.RETURNED,
                OrderItem.product_id == product_id,
                OrderItem.is_deleted.is_(False),
            )
            .limit(1)
        )
        return self.db.scalars(statement).first() is not None


class OrderStatusHistoryRepository(BaseRepository[OrderStatusHistory]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, OrderStatusHistory)


class OrderTimelineRepository(BaseRepository[OrderTimeline]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, OrderTimeline)

    def list_for_order(self, order_id: uuid.UUID) -> list[OrderTimeline]:
        statement = (
            select(OrderTimeline)
            .where(
                OrderTimeline.order_id == order_id,
                OrderTimeline.is_deleted.is_(False),
            )
            .order_by(OrderTimeline.created_at.asc())
        )
        return list(self.db.scalars(statement).all())
