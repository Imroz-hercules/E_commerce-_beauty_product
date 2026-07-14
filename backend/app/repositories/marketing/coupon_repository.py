"""Coupon repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.marketing.coupon import Coupon
from app.repositories.base import BaseRepository


class CouponRepository(BaseRepository[Coupon]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Coupon)

    def get_by_id(self, coupon_id: uuid.UUID) -> Coupon | None:
        statement = select(Coupon).where(
            Coupon.id == coupon_id,
            Coupon.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def get_by_code(self, code: str) -> Coupon | None:
        statement = select(Coupon).where(
            func.upper(Coupon.code) == code.upper().strip(),
            Coupon.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_paginated(
        self, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[Coupon], int]:
        filters = [Coupon.is_deleted.is_(False)]
        total = int(
            self.db.scalar(select(func.count()).select_from(Coupon).where(*filters)) or 0
        )
        statement = (
            select(Coupon)
            .where(*filters)
            .order_by(Coupon.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(statement).all()), total

    def code_exists(self, code: str, *, exclude_id: uuid.UUID | None = None) -> bool:
        statement = select(Coupon.id).where(
            func.upper(Coupon.code) == code.upper().strip(),
            Coupon.is_deleted.is_(False),
        )
        if exclude_id is not None:
            statement = statement.where(Coupon.id != exclude_id)
        return self.db.scalars(statement).first() is not None
