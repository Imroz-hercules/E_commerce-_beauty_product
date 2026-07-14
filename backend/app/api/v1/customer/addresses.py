"""Customer address API routes."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, status

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.schemas.common import APIResponse
from app.schemas.customer.address import AddressCreate, AddressResponse, AddressUpdate
from app.services.customer.address_service import AddressService

router = APIRouter(prefix="/addresses", tags=["Addresses"])


@router.get("", response_model=APIResponse[list[AddressResponse]])
def list_addresses(
    customer: CurrentCustomer, db: DbSession
) -> APIResponse[list[AddressResponse]]:
    data = AddressService(db).list_addresses(customer)
    return success_response(data, message="Addresses fetched successfully")


@router.post(
    "",
    response_model=APIResponse[AddressResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_address(
    payload: AddressCreate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[AddressResponse]:
    data = AddressService(db).create(customer, payload, actor_id=customer.user_id)
    return success_response(data, message="Address created successfully")


@router.put("/{address_id}", response_model=APIResponse[AddressResponse])
def update_address(
    address_id: uuid.UUID,
    payload: AddressUpdate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[AddressResponse]:
    data = AddressService(db).update(
        customer, address_id, payload, actor_id=customer.user_id
    )
    return success_response(data, message="Address updated successfully")


@router.delete("/{address_id}", response_model=APIResponse[None])
def delete_address(
    address_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[None]:
    AddressService(db).delete(customer, address_id, actor_id=customer.user_id)
    return success_response(message="Address deleted successfully")


@router.patch("/{address_id}/default", response_model=APIResponse[AddressResponse])
def set_default_address(
    address_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[AddressResponse]:
    data = AddressService(db).set_default(
        customer, address_id, actor_id=customer.user_id
    )
    return success_response(data, message="Default address updated successfully")
