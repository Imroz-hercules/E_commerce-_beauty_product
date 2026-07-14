"""Email template model."""

from __future__ import annotations

from sqlalchemy import Index, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel


class EmailTemplate(BaseModel):
    """Persisted email template overridden via admin UI."""

    __tablename__ = "email_templates"
    __table_args__ = (
        UniqueConstraint("key", name="uq_email_templates_key"),
        Index("idx_email_templates_key", "key"),
    )

    key: Mapped[str] = mapped_column(String(100), nullable=False)
    subject: Mapped[str] = mapped_column(String(255), nullable=False)
    body_html: Mapped[str] = mapped_column(Text, nullable=False)
    body_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)
