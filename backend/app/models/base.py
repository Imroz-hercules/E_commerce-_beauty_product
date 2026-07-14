"""Declarative base model for all domain tables."""

from app.db.database import Base
from app.models.mixins import (
    AuditMixin,
    SoftDeleteMixin,
    TimestampMixin,
    UUIDPrimaryKeyMixin,
    VersionMixin,
)


class BaseModel(
    UUIDPrimaryKeyMixin,
    TimestampMixin,
    SoftDeleteMixin,
    AuditMixin,
    VersionMixin,
    Base,
):
    """
    Abstract base for business entities.

    Provides: id, created_at, updated_at, created_by, updated_by,
    is_active, is_deleted, deleted_at, version.
    """

    __abstract__ = True
