"""Cart API routes."""

from __future__ import annotations

import uuid

from fastapi import APIRouter

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.schemas.common import APIResponse
from app.schemas.customer.cart import (
    CartItemCreate,
    CartItemUpdate,
    CartResponse,
    CartSummaryResponse,
)
from app.services.customer.cart_service import CartService

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("", response_model=APIResponse[CartResponse])
def get_cart(customer: CurrentCustomer, db: DbSession) -> APIResponse[CartResponse]:
    data = CartService(db).get_cart(customer)
    return success_response(data, message="Cart fetched successfully")


@router.post("/items", response_model=APIResponse[CartResponse])
def add_cart_item(
    payload: CartItemCreate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[CartResponse]:
    data = CartService(db).add_item(customer, payload, actor_id=customer.user_id)
    return success_response(data, message="Cart item added successfully")


@router.put("/items/{item_id}", response_model=APIResponse[CartResponse])
def update_cart_item(
    item_id: uuid.UUID,
    payload: CartItemUpdate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[CartResponse]:
    data = CartService(db).update_item(
        customer, item_id, payload, actor_id=customer.user_id
    )
    return success_response(data, message="Cart item updated successfully")


@router.delete("/items/{item_id}", response_model=APIResponse[CartResponse])
def delete_cart_item(
    item_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[CartResponse]:
    data = CartService(db).remove_item(customer, item_id, actor_id=customer.user_id)
    return success_response(data, message="Cart item removed successfully")


@router.delete("", response_model=APIResponse[CartResponse])
def clear_cart(customer: CurrentCustomer, db: DbSession) -> APIResponse[CartResponse]:
    data = CartService(db).clear(customer, actor_id=customer.user_id)
    return success_response(data, message="Cart cleared successfully")


@router.get("/summary", response_model=APIResponse[CartSummaryResponse])
def cart_summary(
    customer: CurrentCustomer, db: DbSession
) -> APIResponse[CartSummaryResponse]:
    data = CartService(db).summary(customer)
    return success_response(data, message="Cart summary fetched successfully")
