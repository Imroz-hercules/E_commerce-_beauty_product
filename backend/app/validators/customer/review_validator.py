"""Review eligibility validators."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import (
    BusinessException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.models.customer.customer import Customer
from app.models.enums import ReviewStatus
from app.models.review.review import Review
from app.repositories.catalog.product_repository import ProductRepository
from app.repositories.customer.order_repository import OrderRepository
from app.repositories.customer.review_repository import ReviewRepository


class ReviewValidator:
    def __init__(self, db: Session) -> None:
        self.reviews = ReviewRepository(db)
        self.orders = OrderRepository(db)
        self.products = ProductRepository(db)

    def validate_create(self, customer: Customer, product_id: uuid.UUID) -> None:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")
        if self.reviews.get_by_customer_product(customer.id, product_id) is not None:
            raise ConflictException("You have already reviewed this product")
        if not self.orders.has_delivered_product(customer.id, product_id):
            raise BusinessException(
                "Review requires a delivered order containing this product"
            )
        if self.orders.has_returned_product(customer.id, product_id):
            raise BusinessException(
                "Cannot review a product from a returned order"
            )

    def get_owned_pending(self, review_id: uuid.UUID, customer: Customer) -> Review:
        review = self.reviews.get_by_id(review_id)
        if review is None:
            raise NotFoundException("Review not found")
        if review.customer_id != customer.id:
            raise ForbiddenException("Review does not belong to customer")
        if review.status != ReviewStatus.PENDING:
            raise BusinessException("Only pending reviews can be modified")
        return review
