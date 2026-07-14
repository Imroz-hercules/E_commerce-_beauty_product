"""Cart repository."""

from __future__ import annotations

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.models.customer.cart import Cart, CartItem
from app.repositories.base import BaseRepository


class CartRepository(BaseRepository[Cart]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Cart)

    def get_by_customer_id(
        self, customer_id: uuid.UUID, *, with_items: bool = True
    ) -> Cart | None:
        statement = select(Cart).where(
            Cart.customer_id == customer_id,
            Cart.is_deleted.is_(False),
        )
        if with_items:
            statement = statement.options(
                selectinload(Cart.items).selectinload(CartItem.product)
            )
        return self.db.scalars(statement).first()

    def get_or_create(self, customer_id: uuid.UUID, *, currency: str = "INR") -> Cart:
        cart = self.get_by_customer_id(customer_id, with_items=True)
        if cart is not None:
            return cart
        cart = Cart(customer_id=customer_id, currency=currency)
        return self.add(cart)


class CartItemRepository(BaseRepository[CartItem]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, CartItem)

    def get_by_id(self, item_id: uuid.UUID) -> CartItem | None:
        statement = (
            select(CartItem)
            .where(CartItem.id == item_id, CartItem.is_deleted.is_(False))
            .options(selectinload(CartItem.product), selectinload(CartItem.cart))
        )
        return self.db.scalars(statement).first()

    def get_by_cart_product(
        self,
        cart_id: uuid.UUID,
        product_id: uuid.UUID,
        *,
        include_deleted: bool = False,
    ) -> CartItem | None:
        statement = select(CartItem).where(
            CartItem.cart_id == cart_id,
            CartItem.product_id == product_id,
        )
        if not include_deleted:
            statement = statement.where(CartItem.is_deleted.is_(False))
        return self.db.scalars(statement).first()

    def list_active_for_cart(self, cart_id: uuid.UUID) -> list[CartItem]:
        statement = (
            select(CartItem)
            .where(CartItem.cart_id == cart_id, CartItem.is_deleted.is_(False))
            .options(selectinload(CartItem.product))
            .order_by(CartItem.created_at.asc())
        )
        return list(self.db.scalars(statement).all())

    def count_items_for_customer(self, customer_id: uuid.UUID) -> int:
        statement = (
            select(func.count())
            .select_from(CartItem)
            .join(Cart, Cart.id == CartItem.cart_id)
            .where(
                Cart.customer_id == customer_id,
                Cart.is_deleted.is_(False),
                CartItem.is_deleted.is_(False),
            )
        )
        return int(self.db.scalar(statement) or 0)
