"""Brand API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.catalog.brand import BrandCreate, BrandResponse, BrandStatusUpdate, BrandUpdate
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.catalog.brand_service import BrandService

router = APIRouter(prefix="/brands", tags=["Brands"])


@router.get("", response_model=APIResponse[list[BrandResponse]])
def list_brands(
    db: DbSession,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    active_only: bool = Query(False),
) -> APIResponse[list[BrandResponse]]:
    data, pagination = BrandService(db).list_brands(
        page=page, page_size=page_size, active_only=active_only
    )
    return success_response(data, message="Brands fetched successfully", pagination=pagination)


@router.post(
    "",
    response_model=APIResponse[BrandResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_brand(
    payload: BrandCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_CREATE))],
) -> APIResponse[BrandResponse]:
    data = BrandService(db).create(payload, actor_id=user.id)
    return success_response(data, message="Brand created successfully")


@router.get("/{brand_id}", response_model=APIResponse[BrandResponse])
def get_brand(brand_id: uuid.UUID, db: DbSession) -> APIResponse[BrandResponse]:
    data = BrandService(db).get(brand_id)
    return success_response(data, message="Brand fetched successfully")


@router.put("/{brand_id}", response_model=APIResponse[BrandResponse])
def update_brand(
    brand_id: uuid.UUID,
    payload: BrandUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[BrandResponse]:
    data = BrandService(db).update(brand_id, payload, actor_id=user.id)
    return success_response(data, message="Brand updated successfully")


@router.delete("/{brand_id}", response_model=APIResponse[None])
def delete_brand(
    brand_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_DELETE))],
) -> APIResponse[None]:
    BrandService(db).delete(brand_id, actor_id=user.id)
    return success_response(message="Brand deleted successfully")


@router.patch("/{brand_id}/status", response_model=APIResponse[BrandResponse])
def patch_brand_status(
    brand_id: uuid.UUID,
    payload: BrandStatusUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.PRODUCTS_UPDATE))],
) -> APIResponse[BrandResponse]:
    data = BrandService(db).update_status(brand_id, payload, actor_id=user.id)
    return success_response(data, message="Brand status updated successfully")
