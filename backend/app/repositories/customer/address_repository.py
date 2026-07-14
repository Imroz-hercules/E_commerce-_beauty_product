"""Address repository."""

from __future__ import annotations

import uuid

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.customer.address import Address
from app.models.enums import AddressType
from app.repositories.base import BaseRepository


class AddressRepository(BaseRepository[Address]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Address)

    def get_by_id(self, address_id: uuid.UUID) -> Address | None:
        statement = select(Address).where(
            Address.id == address_id,
            Address.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_for_customer(self, customer_id: uuid.UUID) -> list[Address]:
        statement = (
            select(Address)
            .where(
                Address.customer_id == customer_id,
                Address.is_deleted.is_(False),
            )
            .order_by(Address.is_default.desc(), Address.created_at.desc())
        )
        return list(self.db.scalars(statement).all())

    def count_for_customer(self, customer_id: uuid.UUID) -> int:
        from sqlalchemy import func

        statement = select(func.count()).select_from(Address).where(
            Address.customer_id == customer_id,
            Address.is_deleted.is_(False),
        )
        return int(self.db.scalar(statement) or 0)

    def clear_default(
        self,
        customer_id: uuid.UUID,
        *,
        for_shipping: bool = False,
        for_billing: bool = False,
        exclude_id: uuid.UUID | None = None,
    ) -> None:
        """Clear is_default on conflicting addresses for shipping and/or billing."""
        if not for_shipping and not for_billing:
            return
        types: set[AddressType] = set()
        if for_shipping:
            types.update({AddressType.SHIPPING, AddressType.BOTH})
        if for_billing:
            types.update({AddressType.BILLING, AddressType.BOTH})

        statement = (
            update(Address)
            .where(
                Address.customer_id == customer_id,
                Address.is_deleted.is_(False),
                Address.is_default.is_(True),
                Address.address_type.in_(list(types)),
            )
            .values(is_default=False)
        )
        if exclude_id is not None:
            statement = statement.where(Address.id != exclude_id)
        self.db.execute(statement)
