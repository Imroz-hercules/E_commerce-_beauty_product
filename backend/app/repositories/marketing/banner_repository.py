"""Banner repository."""

from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.marketing.banner import Banner
from app.repositories.base import BaseRepository


class BannerRepository(BaseRepository[Banner]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Banner)

    def get_by_id(self, banner_id: uuid.UUID) -> Banner | None:
        statement = select(Banner).where(
            Banner.id == banner_id,
            Banner.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_paginated(
        self, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[Banner], int]:
        filters = [Banner.is_deleted.is_(False)]
        total = int(
            self.db.scalar(select(func.count()).select_from(Banner).where(*filters)) or 0
        )
        statement = (
            select(Banner)
            .where(*filters)
            .order_by(Banner.priority.desc(), Banner.sort_order.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).all()), total

    def list_public(self) -> list[Banner]:
        now = datetime.now(UTC)
        statement = (
            select(Banner)
            .where(
                Banner.is_deleted.is_(False),
                Banner.is_active.is_(True),
                or_(Banner.starts_at.is_(None), Banner.starts_at <= now),
                or_(Banner.ends_at.is_(None), Banner.ends_at >= now),
            )
            .order_by(Banner.priority.desc(), Banner.sort_order.asc())
        )
        return list(self.db.scalars(statement).all())
