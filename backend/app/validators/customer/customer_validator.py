"""Customer ownership / profile validators."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import ForbiddenException, NotFoundException
from app.models.customer.customer import Customer
from app.repositories.customer.customer_repository import CustomerRepository


class CustomerValidator:
    def __init__(self, db: Session) -> None:
        self.customers = CustomerRepository(db)

    def ensure_owned(self, customer: Customer, customer_id: uuid.UUID) -> None:
        if customer.id != customer_id:
            raise ForbiddenException("Customer resource ownership mismatch")

    def get_active_or_404(self, customer_id: uuid.UUID) -> Customer:
        customer = self.customers.get_by_id(customer_id)
        if customer is None:
            raise NotFoundException("Customer not found")
        return customer
