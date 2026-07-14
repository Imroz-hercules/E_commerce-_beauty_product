"""Customer address service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.models.customer.address import Address
from app.models.customer.customer import Customer
from app.models.enums import AddressType
from app.repositories.customer.address_repository import AddressRepository
from app.schemas.customer.address import AddressCreate, AddressResponse, AddressUpdate
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.customer.address_validator import AddressValidator


class AddressService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.addresses = AddressRepository(db)
        self.validator = AddressValidator(db)

    def list_addresses(self, customer: Customer) -> list[AddressResponse]:
        rows = self.addresses.list_for_customer(customer.id)
        return [AddressResponse.model_validate(a) for a in rows]

    def create(
        self,
        customer: Customer,
        payload: AddressCreate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> AddressResponse:
        if payload.is_default:
            self._clear_defaults_for_type(customer.id, payload.address_type)
        address = Address(
            customer_id=customer.id,
            label=payload.label,
            address_type=payload.address_type,
            full_name=payload.full_name.strip(),
            phone=payload.phone,
            line1=payload.line1.strip(),
            line2=payload.line2,
            city=payload.city.strip(),
            state=payload.state,
            postal_code=payload.postal_code.strip(),
            country=payload.country.strip(),
            is_default=payload.is_default,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.addresses.add(address)
        self.db.commit()
        self.db.refresh(address)
        return AddressResponse.model_validate(address)

    def update(
        self,
        customer: Customer,
        address_id: uuid.UUID,
        payload: AddressUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> AddressResponse:
        address = self.validator.get_owned(address_id, customer)
        data = payload.model_dump(exclude_unset=True)
        address_type = data.get("address_type", address.address_type)
        is_default = data.get("is_default", address.is_default)
        if is_default:
            self._clear_defaults_for_type(
                customer.id, address_type, exclude_id=address.id
            )
        for key, value in data.items():
            if isinstance(value, str) and key in {
                "full_name",
                "line1",
                "city",
                "postal_code",
                "country",
            }:
                value = value.strip()
            setattr(address, key, value)
        if actor_id is not None:
            address.updated_by = actor_id
        self.db.commit()
        self.db.refresh(address)
        return AddressResponse.model_validate(address)

    def delete(
        self,
        customer: Customer,
        address_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        address = self.validator.get_owned(address_id, customer)
        apply_soft_delete(address)
        if actor_id is not None:
            address.updated_by = actor_id
        self.db.commit()

    def set_default(
        self,
        customer: Customer,
        address_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> AddressResponse:
        address = self.validator.get_owned(address_id, customer)
        self._clear_defaults_for_type(
            customer.id, address.address_type, exclude_id=address.id
        )
        address.is_default = True
        if actor_id is not None:
            address.updated_by = actor_id
        self.db.commit()
        self.db.refresh(address)
        return AddressResponse.model_validate(address)

    def _clear_defaults_for_type(
        self,
        customer_id: uuid.UUID,
        address_type: AddressType,
        *,
        exclude_id: uuid.UUID | None = None,
    ) -> None:
        for_shipping = address_type in {AddressType.SHIPPING, AddressType.BOTH}
        for_billing = address_type in {AddressType.BILLING, AddressType.BOTH}
        self.addresses.clear_default(
            customer_id,
            for_shipping=for_shipping,
            for_billing=for_billing,
            exclude_id=exclude_id,
        )

    @staticmethod
    def to_snapshot(address: Address) -> dict:
        return {
            "id": str(address.id),
            "label": address.label,
            "address_type": address.address_type.value,
            "full_name": address.full_name,
            "phone": address.phone,
            "line1": address.line1,
            "line2": address.line2,
            "city": address.city,
            "state": address.state,
            "postal_code": address.postal_code,
            "country": address.country,
        }
