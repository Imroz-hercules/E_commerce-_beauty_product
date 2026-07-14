"""Idempotent RBAC seed for roles and permissions."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.auth.permission import Permission
from app.models.auth.role import Role
from app.models.enums import RoleType
from app.security.permissions import PERMISSION_LABELS, ROLE_PERMISSIONS

ROLE_META: dict[str, tuple[str, RoleType, str]] = {
    "admin": ("Administrator", RoleType.ADMIN, "Full system access"),
    "manager": ("Manager", RoleType.MANAGER, "Store and order management"),
    "inventory": ("Inventory", RoleType.INVENTORY, "Stock and catalog operations"),
    "marketing": ("Marketing", RoleType.MARKETING, "Campaigns and banners"),
    "support": ("Support", RoleType.SUPPORT, "Customer and order support"),
    "customer": ("Customer", RoleType.CUSTOMER, "Storefront customer account"),
}


def seed_rbac(db: Session) -> dict[str, int]:
    """Idempotently seed permissions and roles. Returns counts created."""
    created_permissions = 0
    created_roles = 0

    permission_by_key: dict[str, Permission] = {}
    for key, (label, module) in PERMISSION_LABELS.items():
        existing = db.scalars(select(Permission).where(Permission.key == key)).first()
        if existing is None:
            existing = Permission(key=key, label=label, module=module)
            db.add(existing)
            created_permissions += 1
        permission_by_key[key] = existing

    db.flush()

    for slug, keys in ROLE_PERMISSIONS.items():
        name, role_type, description = ROLE_META[slug]
        role = db.scalars(select(Role).where(Role.slug == slug)).first()
        if role is None:
            role = Role(
                name=name,
                slug=slug,
                description=description,
                role_type=role_type,
            )
            db.add(role)
            created_roles += 1
            db.flush()

        desired = [permission_by_key[k] for k in keys if k in permission_by_key]
        role.permissions = desired

    db.commit()
    return {
        "permissions_created": created_permissions,
        "roles_created": created_roles,
        "permissions_total": len(permission_by_key),
        "roles_total": len(ROLE_PERMISSIONS),
    }
