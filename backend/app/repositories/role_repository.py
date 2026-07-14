"""Role and permission repositories."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.auth.permission import Permission
from app.models.auth.role import Role
from app.repositories.base import BaseRepository


class RoleRepository(BaseRepository[Role]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Role)

    def get_by_slug(self, slug: str) -> Role | None:
        statement = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where(Role.slug == slug, Role.is_deleted.is_(False))
        )
        return self.db.scalars(statement).first()

    def get_with_permissions(self, role_id: uuid.UUID) -> Role | None:
        statement = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where(Role.id == role_id, Role.is_deleted.is_(False))
        )
        return self.db.scalars(statement).first()

    def list_all(self, *, include_customer: bool = True) -> list[Role]:
        statement = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where(Role.is_deleted.is_(False))
            .order_by(Role.name.asc())
        )
        roles = list(self.db.scalars(statement).unique().all())
        if not include_customer:
            roles = [role for role in roles if role.slug != "customer"]
        return roles


class PermissionRepository(BaseRepository[Permission]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Permission)

    def get_by_key(self, key: str) -> Permission | None:
        statement = select(Permission).where(
            Permission.key == key,
            Permission.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_all(self) -> list[Permission]:
        statement = (
            select(Permission)
            .where(Permission.is_deleted.is_(False))
            .order_by(Permission.module.asc(), Permission.key.asc())
        )
        return list(self.db.scalars(statement).all())

    def list_by_keys(self, keys: list[str]) -> list[Permission]:
        if not keys:
            return []
        statement = select(Permission).where(
            Permission.key.in_(keys),
            Permission.is_deleted.is_(False),
        )
        return list(self.db.scalars(statement).all())
