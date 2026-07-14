"""Product review service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.models.customer.customer import Customer
from app.models.enums import ReviewStatus
from app.models.review.review import Review
from app.repositories.customer.review_repository import ReviewRepository
from app.schemas.customer.review import ReviewCreate, ReviewResponse, ReviewUpdate
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.customer.review_validator import ReviewValidator


class ReviewService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.reviews = ReviewRepository(db)
        self.validator = ReviewValidator(db)

    def list_for_product(self, product_id: uuid.UUID) -> list[ReviewResponse]:
        rows = self.reviews.list_approved_for_product(product_id)
        return [ReviewResponse.model_validate(r) for r in rows]

    def create(
        self,
        customer: Customer,
        payload: ReviewCreate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ReviewResponse:
        self.validator.validate_create(customer, payload.product_id)
        review = Review(
            product_id=payload.product_id,
            customer_id=customer.id,
            rating=payload.rating,
            title=payload.title,
            body=payload.body.strip(),
            status=ReviewStatus.PENDING,
            is_verified_purchase=True,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.reviews.add(review)
        self.db.commit()
        self.db.refresh(review)
        return ReviewResponse.model_validate(review)

    def update(
        self,
        customer: Customer,
        review_id: uuid.UUID,
        payload: ReviewUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> ReviewResponse:
        review = self.validator.get_owned_pending(review_id, customer)
        data = payload.model_dump(exclude_unset=True)
        if "body" in data and data["body"] is not None:
            data["body"] = str(data["body"]).strip()
        for key, value in data.items():
            setattr(review, key, value)
        if actor_id is not None:
            review.updated_by = actor_id
        self.db.commit()
        self.db.refresh(review)
        return ReviewResponse.model_validate(review)

    def delete(
        self,
        customer: Customer,
        review_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        review = self.validator.get_owned_pending(review_id, customer)
        apply_soft_delete(review)
        if actor_id is not None:
            review.updated_by = actor_id
        self.db.commit()
