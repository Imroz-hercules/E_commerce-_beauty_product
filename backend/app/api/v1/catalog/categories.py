"""Category API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.catalog.category import (
    CategoryCreate,
    CategoryResponse,
    CategorySortOrderUpdate,
    CategoryStatusUpdate,
    CategoryUpdate,
)
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.catalog.category_service import CategoryService

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=APIResponse[list[CategoryResponse]])
def list_categories(
    db: DbSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    active_only: bool = Query(False),
) -> APIResponse[list[CategoryResponse]]:
    data, pagination = CategoryService(db).list_categories(
        page=page, page_size=page_size, active_only=active_only
    )
    return success_response(data, message="Categories fetched successfully", pagination=pagination)


@router.post(
    "",
    response_model=APIResponse[CategoryResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    payload: CategoryCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_CREATE))],
) -> APIResponse[CategoryResponse]:
    data = CategoryService(db).create(payload, actor_id=user.id)
    return success_response(data, message="Category created successfully")


@router.get("/{category_id}", response_model=APIResponse[CategoryResponse])
def get_category(category_id: uuid.UUID, db: DbSession) -> APIResponse[CategoryResponse]:
    data = CategoryService(db).get(category_id)
    return success_response(data, message="Category fetched successfully")


@router.put("/{category_id}", response_model=APIResponse[CategoryResponse])
def update_category(
    category_id: uuid.UUID,
    payload: CategoryUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[CategoryResponse]:
    data = CategoryService(db).update(category_id, payload, actor_id=user.id)
    return success_response(data, message="Category updated successfully")


@router.delete("/{category_id}", response_model=APIResponse[None])
def delete_category(
    category_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_DELETE))],
) -> APIResponse[None]:
    CategoryService(db).delete(category_id, actor_id=user.id)
    return success_response(message="Category deleted successfully")


@router.patch("/{category_id}/status", response_model=APIResponse[CategoryResponse])
def patch_category_status(
    category_id: uuid.UUID,
    payload: CategoryStatusUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[CategoryResponse]:
    data = CategoryService(db).update_status(category_id, payload, actor_id=user.id)
    return success_response(data, message="Category status updated successfully")


@router.patch("/{category_id}/sort-order", response_model=APIResponse[CategoryResponse])
def patch_category_sort_order(
    category_id: uuid.UUID,
    payload: CategorySortOrderUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[CategoryResponse]:
    data = CategoryService(db).update_sort_order(category_id, payload, actor_id=user.id)
    return success_response(data, message="Category sort order updated successfully")
