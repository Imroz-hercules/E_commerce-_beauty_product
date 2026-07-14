"""Inventory admin API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status

from pydantic import BaseModel, Field

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.schemas.inventory.inventory import (
    InventoryAdjustRequest,
    InventoryHistoryParams,
    InventoryHistoryResponse,
    InventoryListParams,
    InventoryResponse,
)
from app.security.permissions import Permission
from app.services.inventory.inventory_service import InventoryService

router = APIRouter(prefix="/inventory", tags=["Inventory"])


class InventoryBulkDeleteRequest(BaseModel):
    product_ids: list[uuid.UUID] = Field(min_length=1, max_length=100)


class InventoryHistoryBulkDeleteRequest(BaseModel):
    history_ids: list[uuid.UUID] = Field(min_length=1, max_length=100)


@router.get("", response_model=APIResponse[list[InventoryResponse]])
def list_inventory(
    db: DbSession,
    params: Annotated[InventoryListParams, Depends()],
    _: Annotated[User, Depends(require_permission(Permission.INVENTORY_VIEW))],
) -> APIResponse[list[InventoryResponse]]:
    data, pagination = InventoryService(db).list_inventory(params)
    return success_response(data, message="Inventory fetched successfully", pagination=pagination)


@router.get("/low-stock", response_model=APIResponse[list[InventoryResponse]])
def low_stock(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.INVENTORY_VIEW))],
) -> APIResponse[list[InventoryResponse]]:
    data = InventoryService(db).low_stock()
    return success_response(data, message="Low stock fetched successfully")


@router.get("/out-of-stock", response_model=APIResponse[list[InventoryResponse]])
def out_of_stock(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.INVENTORY_VIEW))],
) -> APIResponse[list[InventoryResponse]]:
    data = InventoryService(db).out_of_stock()
    return success_response(data, message="Out of stock fetched successfully")


@router.get("/history", response_model=APIResponse[list[InventoryHistoryResponse]])
def inventory_history(
    db: DbSession,
    params: Annotated[InventoryHistoryParams, Depends()],
    _: Annotated[User, Depends(require_permission(Permission.INVENTORY_VIEW))],
) -> APIResponse[list[InventoryHistoryResponse]]:
    data, pagination = InventoryService(db).list_history(params)
    return success_response(
        data, message="Inventory history fetched successfully", pagination=pagination
    )


@router.post("/history/bulk-delete", response_model=APIResponse[dict[str, int]])
def bulk_delete_inventory_history(
    payload: InventoryHistoryBulkDeleteRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[dict[str, int]]:
    deleted = InventoryService(db).delete_history_many(
        payload.history_ids, actor_id=user.id
    )
    return success_response(
        {"deleted": deleted},
        message=f"{deleted} stock history record(s) deleted successfully",
    )


@router.delete("/history/{history_id}", response_model=APIResponse[None])
def delete_inventory_history(
    history_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[None]:
    InventoryService(db).delete_history(history_id, actor_id=user.id)
    return success_response(message="Stock history deleted successfully")


@router.post(
    "/adjust",
    response_model=APIResponse[InventoryResponse],
    status_code=status.HTTP_200_OK,
)
def adjust_inventory_post(
    payload: InventoryAdjustRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[InventoryResponse]:
    if payload.product_id is None:
        from app.exceptions.base import ValidationException

        raise ValidationException("product_id is required")
    data = InventoryService(db).adjust(payload.product_id, payload, actor_id=user.id)
    return success_response(data, message="Inventory adjusted successfully")


@router.post("/bulk-delete", response_model=APIResponse[dict[str, int]])
def bulk_delete_inventory(
    payload: InventoryBulkDeleteRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[dict[str, int]]:
    deleted = InventoryService(db).delete_many(payload.product_ids, actor_id=user.id)
    return success_response(
        {"deleted": deleted},
        message=f"{deleted} inventory record(s) deleted successfully",
    )


@router.get("/{product_id}", response_model=APIResponse[InventoryResponse])
def get_inventory(
    product_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.INVENTORY_VIEW))],
) -> APIResponse[InventoryResponse]:
    data = InventoryService(db).get_by_product(product_id)
    return success_response(data, message="Inventory fetched successfully")


@router.delete("/{product_id}", response_model=APIResponse[None])
def delete_inventory(
    product_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[None]:
    InventoryService(db).delete(product_id, actor_id=user.id)
    return success_response(message="Inventory deleted successfully")


@router.patch("/{product_id}/adjust", response_model=APIResponse[InventoryResponse])
def adjust_inventory(
    product_id: uuid.UUID,
    payload: InventoryAdjustRequest,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.INVENTORY_ADJUST))],
) -> APIResponse[InventoryResponse]:
    data = InventoryService(db).adjust(product_id, payload, actor_id=user.id)
    return success_response(data, message="Inventory adjusted successfully")
