"""Admin user / role / permission management service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
    ValidationException,
)
from app.models.auth.permission import Permission as PermissionModel
from app.models.auth.role import Role
from app.models.auth.user import User
from app.models.enums import UserStatus
from app.repositories.role_repository import PermissionRepository, RoleRepository
from app.repositories.user_repository import UserRepository
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.users import (
    AdminUserCreate,
    AdminUserResponse,
    AdminUserStatusUpdate,
    AdminUserUpdate,
    PermissionResponse,
    RoleResponse,
    RoleUpdate,
)
from app.services.base import BaseService
from app.services.password_service import PasswordService
from app.utils.helpers import apply_soft_delete


def _parse_status(value: str) -> UserStatus:
    try:
        return UserStatus(value.lower())
    except ValueError as exc:
        raise ValidationException(
            f"Invalid status '{value}'. Expected one of: "
            + ", ".join(s.value for s in UserStatus)
        ) from exc


def permission_to_response(permission: PermissionModel) -> PermissionResponse:
    return PermissionResponse(
        id=permission.id,
        key=permission.key,
        label=permission.label,
        module=permission.module,
        description=permission.description,
    )


def role_to_response(role: Role, *, user_count: int = 0) -> RoleResponse:
    return RoleResponse(
        id=role.id,
        name=role.name,
        slug=role.slug,
        description=role.description,
        role_type=role.role_type.value
        if hasattr(role.role_type, "value")
        else str(role.role_type),
        permissions=sorted(p.key for p in role.permissions),
        user_count=user_count,
        is_active=bool(role.is_active),
    )


def admin_user_to_response(user: User) -> AdminUserResponse:
    return AdminUserResponse(
        id=user.id,
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        avatar_url=user.avatar_url,
        status=user.status.value if hasattr(user.status, "value") else str(user.status),
        role_id=user.role.id if user.role else user.role_id,
        role_slug=user.role.slug if user.role else None,
        role_name=user.role.name if user.role else None,
        email_verified=user.email_verified,
        last_login_at=user.last_login_at,
        created_at=user.created_at,
        is_active=bool(user.is_active),
    )


class AdminUserService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.users = UserRepository(db)
        self.roles = RoleRepository(db)
        self.permissions = PermissionRepository(db)
        self.passwords = PasswordService()

    # ── Permissions ──────────────────────────────────────────────

    def list_permissions(self) -> list[PermissionResponse]:
        return [permission_to_response(p) for p in self.permissions.list_all()]

    # ── Roles ────────────────────────────────────────────────────

    def list_roles(self, *, include_customer: bool = False) -> list[RoleResponse]:
        roles = self.roles.list_all(include_customer=include_customer)
        return [
            role_to_response(role, user_count=self.users.count_by_role(role.id))
            for role in roles
        ]

    def get_role(self, role_id: uuid.UUID) -> RoleResponse:
        role = self.roles.get_with_permissions(role_id)
        if role is None:
            raise NotFoundException("Role not found")
        return role_to_response(role, user_count=self.users.count_by_role(role.id))

    def update_role(
        self,
        role_id: uuid.UUID,
        payload: RoleUpdate,
        *,
        actor_id: uuid.UUID,
    ) -> RoleResponse:
        role = self.roles.get_with_permissions(role_id)
        if role is None:
            raise NotFoundException("Role not found")

        if role.slug == "admin" and payload.permission_keys is not None:
            # Keep admin fully privileged — ignore attempts to strip permissions
            # but still allow name/description edits.
            payload = RoleUpdate(
                name=payload.name,
                description=payload.description,
                permission_keys=None,
            )

        if payload.name is not None:
            role.name = payload.name.strip()
        if payload.description is not None:
            role.description = payload.description.strip() or None

        if payload.permission_keys is not None:
            unique_keys = sorted(set(payload.permission_keys))
            found = self.permissions.list_by_keys(unique_keys)
            found_keys = {p.key for p in found}
            missing = [key for key in unique_keys if key not in found_keys]
            if missing:
                raise ValidationException(
                    "Unknown permission keys",
                    errors=[{"field": "permission_keys", "msg": ", ".join(missing)}],
                )
            role.permissions = found

        role.updated_by = actor_id
        self.db.commit()
        role = self.roles.get_with_permissions(role_id)
        assert role is not None
        return role_to_response(role, user_count=self.users.count_by_role(role.id))

    # ── Users ────────────────────────────────────────────────────

    def list_users(
        self,
        *,
        page: int = 1,
        page_size: int = 50,
        search: str | None = None,
        role_slug: str | None = None,
        status: str | None = None,
    ) -> tuple[list[AdminUserResponse], PaginationMeta]:
        status_enum = _parse_status(status) if status else None
        rows, total = self.users.list_admin(
            page=page,
            page_size=page_size,
            search=search,
            role_slug=role_slug,
            status=status_enum,
            staff_only=True,
        )
        return (
            [admin_user_to_response(user) for user in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def get_user(self, user_id: uuid.UUID) -> AdminUserResponse:
        user = self.users.get_with_role(user_id)
        if user is None:
            raise NotFoundException("User not found")
        return admin_user_to_response(user)

    def create_user(
        self,
        payload: AdminUserCreate,
        *,
        actor_id: uuid.UUID,
    ) -> AdminUserResponse:
        if self.users.email_exists(payload.email):
            raise ConflictException("An account with this email already exists")

        role = self.roles.get_by_slug(payload.role_slug)
        if role is None:
            raise ValidationException(f"Role '{payload.role_slug}' not found")
        if role.slug == "customer":
            raise ValidationException("Use public registration for customer accounts")

        self.passwords.validate(payload.password)
        user = User(
            email=payload.email,
            password_hash=self.passwords.hash_unchecked(payload.password),
            first_name=payload.first_name.strip(),
            last_name=payload.last_name.strip(),
            phone=payload.phone,
            status=_parse_status(payload.status),
            role_id=role.id,
            email_verified=True,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.users.add(user)
        self.db.commit()
        created = self.users.get_with_role(user.id)
        assert created is not None
        return admin_user_to_response(created)

    def update_user(
        self,
        user_id: uuid.UUID,
        payload: AdminUserUpdate,
        *,
        actor_id: uuid.UUID,
    ) -> AdminUserResponse:
        user = self.users.get_with_role(user_id)
        if user is None:
            raise NotFoundException("User not found")

        if payload.first_name is not None:
            user.first_name = payload.first_name.strip()
        if payload.last_name is not None:
            user.last_name = payload.last_name.strip()
        if payload.phone is not None:
            user.phone = payload.phone
        if payload.avatar_url is not None:
            user.avatar_url = payload.avatar_url or None
        if payload.status is not None:
            user.status = _parse_status(payload.status)
            user.is_active = user.status == UserStatus.ACTIVE
        if payload.role_slug is not None:
            role = self.roles.get_by_slug(payload.role_slug)
            if role is None:
                raise ValidationException(f"Role '{payload.role_slug}' not found")
            if role.slug == "customer":
                raise ValidationException("Cannot assign customer role via admin users")
            # Prevent demoting the last admin
            if (
                user.role
                and user.role.slug == "admin"
                and role.slug != "admin"
                and self.users.count_by_role(user.role.id) <= 1
            ):
                raise ForbiddenException("Cannot demote the last admin user")
            user.role_id = role.id
        if payload.password:
            self.passwords.validate(payload.password)
            user.password_hash = self.passwords.hash_unchecked(payload.password)

        user.updated_by = actor_id
        self.db.commit()
        updated = self.users.get_with_role(user_id)
        assert updated is not None
        return admin_user_to_response(updated)

    def update_status(
        self,
        user_id: uuid.UUID,
        payload: AdminUserStatusUpdate,
        *,
        actor_id: uuid.UUID,
    ) -> AdminUserResponse:
        return self.update_user(
            user_id,
            AdminUserUpdate(status=payload.status),
            actor_id=actor_id,
        )

    def delete_user(self, user_id: uuid.UUID, *, actor_id: uuid.UUID) -> None:
        user = self.users.get_with_role(user_id)
        if user is None:
            raise NotFoundException("User not found")
        if user.id == actor_id:
            raise ForbiddenException("You cannot delete your own account")
        if user.role and user.role.slug == "admin" and self.users.count_by_role(user.role.id) <= 1:
            raise ForbiddenException("Cannot delete the last admin user")
        apply_soft_delete(user)
        user.updated_by = actor_id
        self.db.commit()
