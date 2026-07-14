"""Address ownership validators."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import ForbiddenException, NotFoundException
from app.models.customer.address import Address
from app.models.customer.customer import Customer
from app.repositories.customer.address_repository import AddressRepository


class AddressValidator:
    def __init__(self, db: Session) -> None:
        self.addresses = AddressRepository(db)

    def get_owned(self, address_id: uuid.UUID, customer: Customer) -> Address:
        address = self.addresses.get_by_id(address_id)
        if address is None:
            raise NotFoundException("Address not found")
        if address.customer_id != customer.id:
            raise ForbiddenException("Address does not belong to customer")
        return address
