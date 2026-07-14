"""Role model and role↔permission association."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy import Column, Enum, ForeignKey, Index, String, Table, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.db.database import Base
from app.models.base import BaseModel
from app.models.enums import RoleType

if TYPE_CHECKING:
    from app.models.auth.permission import Permission
    from app.models.auth.user import User


role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", Uuid, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column(
        "permission_id",
        Uuid,
        ForeignKey("permissions.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Index("idx_role_permissions_role_id", "role_id"),
    Index("idx_role_permissions_permission_id", "permission_id"),
)


class Role(BaseModel):
    """Staff / system role."""

    __tablename__ = "roles"
    __table_args__ = (
        UniqueConstraint("name", name="uq_roles_name"),
        UniqueConstraint("slug", name="uq_roles_slug"),
        Index("idx_roles_role_type", "role_type"),
    )

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
    role_type: Mapped[RoleType] = mapped_column(
        Enum(RoleType, name="role_type", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=RoleType.SUPPORT,
    )

    permissions: Mapped[list[Permission]] = relationship(
        secondary=role_permissions,
        back_populates="roles",
        lazy="selectin",
    )
    users: Mapped[list[User]] = relationship(back_populates="role")
