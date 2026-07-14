"""Wishlist service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException
from app.models.customer.customer import Customer
from app.models.customer.wishlist import Wishlist
from app.repositories.catalog.product_repository import ProductRepository
from app.repositories.customer.wishlist_repository import WishlistRepository
from app.schemas.customer.wishlist import WishlistCreate, WishlistItemResponse, WishlistProductBrief
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.customer.cart_validator import CartValidator


class WishlistService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.wishlist = WishlistRepository(db)
        self.products = ProductRepository(db)
        self.cart_validator = CartValidator(db)

    def list_items(self, customer: Customer) -> list[WishlistItemResponse]:
        rows = self.wishlist.list_for_customer(customer.id)
        return [self._to_response(row) for row in rows]

    def add(
        self,
        customer: Customer,
        payload: WishlistCreate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> WishlistItemResponse:
        self.cart_validator.get_active_product(payload.product_id)
        existing = self.wishlist.get_by_customer_product(
            customer.id, payload.product_id, include_deleted=True
        )
        if existing is not None:
            if existing.is_deleted:
                existing.is_deleted = False
                existing.is_active = True
                existing.deleted_at = None
                existing.updated_by = actor_id
                self.db.commit()
                self.db.refresh(existing)
                product = self.products.get_by_id(existing.product_id)
                existing.product = product  # type: ignore[assignment]
                return self._to_response(existing)
            return self._to_response(existing)

        row = Wishlist(
            customer_id=customer.id,
            product_id=payload.product_id,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.wishlist.add(row)
        self.db.commit()
        loaded = self.wishlist.get_by_customer_product(customer.id, payload.product_id)
        assert loaded is not None
        return self._to_response(loaded)

    def remove(
        self,
        customer: Customer,
        product_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> None:
        row = self.wishlist.get_by_customer_product(customer.id, product_id)
        if row is None:
            raise NotFoundException("Wishlist item not found")
        apply_soft_delete(row)
        if actor_id is not None:
            row.updated_by = actor_id
        self.db.commit()

    @staticmethod
    def _to_response(row: Wishlist) -> WishlistItemResponse:
        product = None
        if row.product is not None and not getattr(row.product, "is_deleted", False):
            product = WishlistProductBrief.model_validate(row.product)
        return WishlistItemResponse(
            id=row.id,
            product_id=row.product_id,
            product=product,
            created_at=row.created_at,
        )
