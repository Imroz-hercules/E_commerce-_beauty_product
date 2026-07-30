"""Customer repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.customer.customer import Customer
from app.repositories.base import BaseRepository


class CustomerRepository(BaseRepository[Customer]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Customer)

    def get_by_id(self, customer_id: uuid.UUID) -> Customer | None:
        statement = select(Customer).where(
            Customer.id == customer_id,
            Customer.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def get_by_user_id(
        self, user_id: uuid.UUID, *, include_deleted: bool = False
    ) -> Customer | None:
        statement = select(Customer).where(Customer.user_id == user_id)
        if not include_deleted:
            statement = statement.where(Customer.is_deleted.is_(False))
        return self.db.scalars(statement).first()

    def get_by_email(self, email: str, *, include_deleted: bool = False) -> Customer | None:
        statement = select(Customer).where(Customer.email == email.lower().strip())
        if not include_deleted:
            statement = statement.where(Customer.is_deleted.is_(False))
        return self.db.scalars(statement).first()

    def next_customer_sequence(self) -> int:
        """Return next global sequence for CUS-######."""
        statement = select(func.max(Customer.customer_number))
        max_number = self.db.scalars(statement).first()
        if not max_number:
            return 1
        try:
            return int(str(max_number).split("-")[-1]) + 1
        except (ValueError, IndexError):
            count = self.db.scalar(select(func.count()).select_from(Customer)) or 0
            return int(count) + 1
