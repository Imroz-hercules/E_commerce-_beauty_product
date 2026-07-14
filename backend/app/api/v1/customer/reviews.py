"""Review API routes."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, status

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.schemas.common import APIResponse
from app.schemas.customer.review import ReviewCreate, ReviewResponse, ReviewUpdate
from app.services.customer.review_service import ReviewService

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get(
    "/product/{product_id}",
    response_model=APIResponse[list[ReviewResponse]],
)
def list_product_reviews(
    product_id: uuid.UUID, db: DbSession
) -> APIResponse[list[ReviewResponse]]:
    data = ReviewService(db).list_for_product(product_id)
    return success_response(data, message="Reviews fetched successfully")


@router.post(
    "",
    response_model=APIResponse[ReviewResponse],
    status_code=status.HTTP_201_CREATED,
)
def create_review(
    payload: ReviewCreate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[ReviewResponse]:
    data = ReviewService(db).create(customer, payload, actor_id=customer.user_id)
    return success_response(data, message="Review created successfully")


@router.put("/{review_id}", response_model=APIResponse[ReviewResponse])
def update_review(
    review_id: uuid.UUID,
    payload: ReviewUpdate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[ReviewResponse]:
    data = ReviewService(db).update(
        customer, review_id, payload, actor_id=customer.user_id
    )
    return success_response(data, message="Review updated successfully")


@router.delete("/{review_id}", response_model=APIResponse[None])
def delete_review(
    review_id: uuid.UUID,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[None]:
    ReviewService(db).delete(customer, review_id, actor_id=customer.user_id)
    return success_response(message="Review deleted successfully")
