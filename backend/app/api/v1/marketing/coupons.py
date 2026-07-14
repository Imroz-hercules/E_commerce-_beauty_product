"""Coupon API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api import success_response
from app.dependencies import CurrentActiveUser, DbSession, require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.schemas.marketing.coupon import (
    CouponCreate,
    CouponResponse,
    CouponUpdate,
    CouponValidateRequest,
    CouponValidateResponse,
)
from app.security.permissions import Permission
from app.services.marketing.coupon_service import CouponService

router = APIRouter(prefix="/coupons", tags=["Coupons"])


@router.get("", response_model=APIResponse[list[CouponResponse]])
def list_coupons(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.COUPON_READ))],
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
) -> APIResponse[list[CouponResponse]]:
    data, pagination = CouponService(db).list(page=page, page_size=page_size)
    return success_response(data, message="Coupons fetched successfully", pagination=pagination)


@router.post(
    "",
    response_model=APIResponse[CouponResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_coupon(
    payload: CouponCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.COUPON_CREATE))],
) -> APIResponse[CouponResponse]:
    data = CouponService(db).create(payload, actor_id=user.id)
    return success_response(data, message="Coupon created successfully")


@router.post("/validate", response_model=APIResponse[CouponValidateResponse])
def validate_coupon(
    payload: CouponValidateRequest,
    db: DbSession,
    _: CurrentActiveUser,
) -> APIResponse[CouponValidateResponse]:
    """Storefront + staff checkout validation — does not mutate usage_count."""
    data = CouponService(db).validate(payload)
    return success_response(data, message="Coupon validated")


@router.get("/{coupon_id}", response_model=APIResponse[CouponResponse])
def get_coupon(
    coupon_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.COUPON_READ))],
) -> APIResponse[CouponResponse]:
    data = CouponService(db).get(coupon_id)
    return success_response(data, message="Coupon fetched successfully")


@router.patch("/{coupon_id}", response_model=APIResponse[CouponResponse])
def update_coupon(
    coupon_id: uuid.UUID,
    payload: CouponUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.COUPON_UPDATE))],
) -> APIResponse[CouponResponse]:
    data = CouponService(db).update(coupon_id, payload, actor_id=user.id)
    return success_response(data, message="Coupon updated successfully")


@router.delete("/{coupon_id}", response_model=APIResponse[None])
def delete_coupon(
    coupon_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.COUPON_DELETE))],
) -> APIResponse[None]:
    CouponService(db).delete(coupon_id, actor_id=user.id)
    return success_response(message="Coupon deleted successfully")
