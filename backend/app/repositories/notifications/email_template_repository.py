"""Email template repository."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.system.email_template import EmailTemplate
from app.repositories.base import BaseRepository


class EmailTemplateRepository(BaseRepository[EmailTemplate]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, EmailTemplate)

    def get_by_key(self, key: str) -> EmailTemplate | None:
        statement = select(EmailTemplate).where(
            EmailTemplate.key == key,
            EmailTemplate.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()
