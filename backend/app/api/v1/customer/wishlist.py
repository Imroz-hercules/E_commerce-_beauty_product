"""Wishlist API routes."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, status

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.schemas.common import APIResponse
from app.schemas.customer.wishlist import WishlistCreate, WishlistItemResponse
from app.services.customer.wishlist_service import WishlistService

router = APIRouter(prefix="/wishlist", tags=["Wishlist"])


@router.get("", response_model=APIResponse[list[WishlistItemResponse]])
def list_wishlist(
    customer: CurrentCustomer, db: DbSession
) -> APIResponse[list[WishlistItemResponse]]:
    data = WishlistService(db).list_items(customer)
    return success_response(data, message="Wishlist fetched successfully")


@router.post(
    "",
    response_model=APIResponse[WishlistItemResponse],
    status_code=status.HTTP_201_CREATED,
)
def add_wishlist(
    payload: WishlistCreate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[WishlistItemResponse]:
    data = WishlistService(db).add(customer, payload, actor_id=customer.user_id)
    return success_response(data, message="Wishlist item added successfully")


@router.delete("/{product_id}", response_model=APIResponse[None])
def remove_wishlist(
    product_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[None]:
    WishlistService(db).remove(customer, product_id, actor_id=customer.user_id)
    return success_response(message="Wishlist item removed successfully")
