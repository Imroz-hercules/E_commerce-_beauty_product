"""Banner API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from fastapi.security import HTTPAuthorizationCredentials

from app.api import success_response
from app.dependencies import DbSession, bearer_scheme, get_current_user, require_permission
from app.exceptions.base import UnauthorizedException
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.schemas.marketing.banner import (
    BannerCreate,
    BannerResponse,
    BannerStatusUpdate,
    BannerUpdate,
)
from app.security.permissions import Permission
from app.services.marketing.banner_service import BannerService

router = APIRouter(prefix="/banners", tags=["Banners"])


def _optional_user(
    db: DbSession,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(bearer_scheme)
    ] = None,
) -> User | None:
    if credentials is None:
        return None
    try:
        return get_current_user(db, credentials)
    except UnauthorizedException:
        return None


def _has_marketing_read(user: User | None) -> bool:
    if user is None or user.role is None:
        return False
    if user.role.slug == "admin":
        return True
    return any(p.key == Permission.MARKETING_READ.value for p in user.role.permissions)


@router.get("", response_model=APIResponse[list[BannerResponse]])
def list_banners(
    db: DbSession,
    user: Annotated[User | None, Depends(_optional_user)] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    admin: bool = Query(
        False,
        description="If true and caller has marketing.read, return full admin list",
    ),
) -> APIResponse[list[BannerResponse]]:
    if admin and _has_marketing_read(user):
        data, pagination = BannerService(db).list_admin(page=page, page_size=page_size)
        return success_response(
            data, message="Banners fetched successfully", pagination=pagination
        )
    data = BannerService(db).list_public()
    return success_response(data, message="Banners fetched successfully")


@router.post(
    "",
    response_model=APIResponse[BannerResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_banner(
    payload: BannerCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.MARKETING_WRITE))],
) -> APIResponse[BannerResponse]:
    data = BannerService(db).create(payload, actor_id=user.id)
    return success_response(data, message="Banner created successfully")


@router.get("/{banner_id}", response_model=APIResponse[BannerResponse])
def get_banner(
    banner_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.MARKETING_READ))],
) -> APIResponse[BannerResponse]:
    data = BannerService(db).get(banner_id)
    return success_response(data, message="Banner fetched successfully")


@router.patch("/{banner_id}", response_model=APIResponse[BannerResponse])
def update_banner(
    banner_id: uuid.UUID,
    payload: BannerUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.MARKETING_WRITE))],
) -> APIResponse[BannerResponse]:
    data = BannerService(db).update(banner_id, payload, actor_id=user.id)
    return success_response(data, message="Banner updated successfully")


@router.patch("/{banner_id}/status", response_model=APIResponse[BannerResponse])
def update_banner_status(
    banner_id: uuid.UUID,
    payload: BannerStatusUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.MARKETING_WRITE))],
) -> APIResponse[BannerResponse]:
    data = BannerService(db).update_status(banner_id, payload, actor_id=user.id)
    return success_response(data, message="Banner status updated successfully")


@router.delete("/{banner_id}", response_model=APIResponse[None])
def delete_banner(
    banner_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.MARKETING_WRITE))],
) -> APIResponse[None]:
    BannerService(db).delete(banner_id, actor_id=user.id)
    return success_response(message="Banner deleted successfully")
