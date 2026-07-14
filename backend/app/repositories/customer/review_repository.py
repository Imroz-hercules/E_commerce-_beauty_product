"""Review repository."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.enums import ReviewStatus
from app.models.review.review import Review
from app.repositories.base import BaseRepository


class ReviewRepository(BaseRepository[Review]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Review)

    def get_by_id(self, review_id: uuid.UUID) -> Review | None:
        statement = select(Review).where(
            Review.id == review_id,
            Review.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def get_by_customer_product(
        self, customer_id: uuid.UUID, product_id: uuid.UUID
    ) -> Review | None:
        statement = select(Review).where(
            Review.customer_id == customer_id,
            Review.product_id == product_id,
            Review.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_approved_for_product(self, product_id: uuid.UUID) -> list[Review]:
        statement = (
            select(Review)
            .where(
                Review.product_id == product_id,
                Review.status == ReviewStatus.APPROVED,
                Review.is_deleted.is_(False),
            )
            .order_by(Review.created_at.desc())
        )
        return list(self.db.scalars(statement).all())
