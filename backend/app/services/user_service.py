"""User service — profile helpers and mapping."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException, UnauthorizedException
from app.models.auth.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import RoleBrief, UserResponse
from app.services.base import BaseService


def split_name(name: str) -> tuple[str, str]:
    parts = name.strip().split(None, 1)
    if len(parts) == 1:
        return parts[0], parts[0]
    return parts[0], parts[1]


def user_to_response(user: User) -> UserResponse:
    role_brief = None
    roles: list[str] = []
    permissions: list[str] = []
    if user.role:
        role_brief = RoleBrief(
            id=user.role.id,
            name=user.role.name,
            slug=user.role.slug,
            role_type=user.role.role_type.value
            if hasattr(user.role.role_type, "value")
            else str(user.role.role_type),
        )
        roles = [user.role.slug]
        permissions = [p.key for p in user.role.permissions]

    return UserResponse(
        id=user.id,
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        avatar_url=user.avatar_url,
        status=user.status.value if hasattr(user.status, "value") else str(user.status),
        email_verified=user.email_verified,
        role=role_brief,
        roles=roles,
        permissions=permissions,
        last_login_at=user.last_login_at,
        created_at=user.created_at,
    )


class UserService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.users = UserRepository(db)

    def get_by_id(self, user_id: uuid.UUID) -> User:
        user = self.users.get_with_role(user_id)
        if user is None:
            raise NotFoundException("User not found")
        return user

    def require_active(self, user: User) -> User:
        if not user.is_active or user.is_deleted:
            raise UnauthorizedException("User account is inactive")
        return user
