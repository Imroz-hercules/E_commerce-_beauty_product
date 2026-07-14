"""Order cancel / ownership validators."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import BusinessException, ForbiddenException, NotFoundException
from app.models.customer.customer import Customer
from app.models.enums import OrderStatus
from app.models.order.order import Order
from app.repositories.customer.order_repository import OrderRepository


class OrderValidator:
    CANCELABLE = {OrderStatus.PENDING, OrderStatus.CONFIRMED}

    def __init__(self, db: Session) -> None:
        self.orders = OrderRepository(db)

    def get_owned(self, order_id: uuid.UUID, customer: Customer) -> Order:
        order = self.orders.get_by_id(order_id, customer_id=customer.id)
        if order is None:
            raise NotFoundException("Order not found")
        if order.customer_id != customer.id:
            raise ForbiddenException("Order does not belong to customer")
        return order

    def validate_cancel(self, order: Order) -> None:
        if order.status not in self.CANCELABLE:
            raise BusinessException(
                f"Order cannot be cancelled in status '{order.status.value}'"
            )
