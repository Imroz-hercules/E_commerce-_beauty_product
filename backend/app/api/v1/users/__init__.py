"""Users / roles / permissions admin API routes."""

from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.schemas.users import (
    AdminUserCreate,
    AdminUserResponse,
    AdminUserStatusUpdate,
    AdminUserUpdate,
    PermissionResponse,
    RoleResponse,
    RoleUpdate,
)
from app.security.permissions import Permission
from app.services.admin_user_service import AdminUserService

router = APIRouter(prefix="/users", tags=["Users"])


# ── Permissions & roles (static paths before /{user_id}) ─────────


@router.get("/permissions", response_model=APIResponse[list[PermissionResponse]])
def list_permissions(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ROLES_MANAGE))],
) -> APIResponse[list[PermissionResponse]]:
    data = AdminUserService(db).list_permissions()
    return success_response(data, message="Permissions fetched successfully")


@router.get("/roles", response_model=APIResponse[list[RoleResponse]])
def list_roles(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ROLES_MANAGE))],
    include_customer: bool = Query(False),
) -> APIResponse[list[RoleResponse]]:
    data = AdminUserService(db).list_roles(include_customer=include_customer)
    return success_response(data, message="Roles fetched successfully")


@router.get("/roles/{role_id}", response_model=APIResponse[RoleResponse])
def get_role(
    role_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.ROLES_MANAGE))],
) -> APIResponse[RoleResponse]:
    data = AdminUserService(db).get_role(role_id)
    return success_response(data, message="Role fetched successfully")


@router.put("/roles/{role_id}", response_model=APIResponse[RoleResponse])
def update_role(
    role_id: uuid.UUID,
    payload: RoleUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.ROLES_MANAGE))],
) -> APIResponse[RoleResponse]:
    data = AdminUserService(db).update_role(role_id, payload, actor_id=user.id)
    return success_response(data, message="Role updated successfully")


# ── Users ────────────────────────────────────────────────────────


@router.get("", response_model=APIResponse[list[AdminUserResponse]])
def list_users(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    search: str | None = Query(None),
    role_slug: str | None = Query(None),
    status: str | None = Query(None),
) -> APIResponse[list[AdminUserResponse]]:
    data, pagination = AdminUserService(db).list_users(
        page=page,
        page_size=page_size,
        search=search,
        role_slug=role_slug,
        status=status,
    )
    return success_response(data, message="Users fetched successfully", pagination=pagination)


@router.post(
    "",
    response_model=APIResponse[AdminUserResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_user(
    payload: AdminUserCreate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
) -> APIResponse[AdminUserResponse]:
    data = AdminUserService(db).create_user(payload, actor_id=user.id)
    return success_response(data, message="User created successfully")


@router.get("/{user_id}", response_model=APIResponse[AdminUserResponse])
def get_user(
    user_id: uuid.UUID,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
) -> APIResponse[AdminUserResponse]:
    data = AdminUserService(db).get_user(user_id)
    return success_response(data, message="User fetched successfully")


@router.put("/{user_id}", response_model=APIResponse[AdminUserResponse])
def update_user(
    user_id: uuid.UUID,
    payload: AdminUserUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
) -> APIResponse[AdminUserResponse]:
    data = AdminUserService(db).update_user(user_id, payload, actor_id=user.id)
    return success_response(data, message="User updated successfully")


@router.patch("/{user_id}/status", response_model=APIResponse[AdminUserResponse])
def patch_user_status(
    user_id: uuid.UUID,
    payload: AdminUserStatusUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
) -> APIResponse[AdminUserResponse]:
    data = AdminUserService(db).update_status(user_id, payload, actor_id=user.id)
    return success_response(data, message="User status updated successfully")


@router.delete("/{user_id}", response_model=APIResponse[None])
def delete_user(
    user_id: uuid.UUID,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.USERS_MANAGE))],
) -> APIResponse[None]:
    AdminUserService(db).delete_user(user_id, actor_id=user.id)
    return success_response(message="User deleted successfully")
