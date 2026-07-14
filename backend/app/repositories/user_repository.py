"""User repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.models.auth.role import Role
from app.models.auth.user import User
from app.models.enums import UserStatus
from app.repositories.base import BaseRepository


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, User)

    def get_by_email(self, email: str) -> User | None:
        statement = (
            select(User)
            .options(selectinload(User.role).selectinload(Role.permissions))
            .where(User.email == email.lower(), User.is_deleted.is_(False))
        )
        return self.db.scalars(statement).first()

    def get_with_role(self, user_id: uuid.UUID) -> User | None:
        statement = (
            select(User)
            .options(selectinload(User.role).selectinload(Role.permissions))
            .where(User.id == user_id, User.is_deleted.is_(False))
        )
        return self.db.scalars(statement).first()

    def email_exists(self, email: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(User.id).where(
            User.email == email.lower(),
            User.is_deleted.is_(False),
        )
        if exclude_id is not None:
            statement = statement.where(User.id != exclude_id)
        return self.db.scalars(statement).first() is not None

    def count_by_role(self, role_id: uuid.UUID) -> int:
        statement = (
            select(func.count())
            .select_from(User)
            .where(User.role_id == role_id, User.is_deleted.is_(False))
        )
        return int(self.db.scalar(statement) or 0)

    def list_admin(
        self,
        *,
        page: int = 1,
        page_size: int = 50,
        search: str | None = None,
        role_slug: str | None = None,
        status: UserStatus | None = None,
        staff_only: bool = True,
    ) -> tuple[list[User], int]:
        filters = [User.is_deleted.is_(False)]
        if staff_only:
            filters.append(Role.slug != "customer")
        if status is not None:
            filters.append(User.status == status)
        if role_slug:
            filters.append(Role.slug == role_slug.lower())
        if search:
            term = f"%{search.strip().lower()}%"
            filters.append(
                or_(
                    func.lower(User.email).like(term),
                    func.lower(User.first_name).like(term),
                    func.lower(User.last_name).like(term),
                )
            )

        base = select(User).outerjoin(Role, User.role_id == Role.id).where(*filters)
        total = int(
            self.db.scalar(select(func.count()).select_from(base.subquery())) or 0
        )
        statement = (
            base.options(selectinload(User.role).selectinload(Role.permissions))
            .order_by(User.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).unique().all()), total
