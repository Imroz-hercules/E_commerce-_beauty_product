"""Cart service — items + summary totals."""

from __future__ import annotations

import uuid
from decimal import Decimal

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import ForbiddenException, NotFoundException
from app.models.customer.cart import Cart, CartItem
from app.models.customer.customer import Customer
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.repositories.customer.cart_repository import CartItemRepository, CartRepository
from app.schemas.customer.cart import (
    CartItemCreate,
    CartItemResponse,
    CartItemUpdate,
    CartProductBrief,
    CartResponse,
    CartSummaryResponse,
)
from app.services.base import BaseService
from app.services.customer.shipping_service import ShippingService
from app.utils.helpers import apply_soft_delete
from app.validators.customer.cart_validator import CartValidator


class CartService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.carts = CartRepository(db)
        self.items = CartItemRepository(db)
        self.inventory = InventoryRepository(db)
        self.validator = CartValidator(db)
        self.shipping = ShippingService()

    def get_cart(self, customer: Customer) -> CartResponse:
        cart = self.carts.get_or_create(
            customer.id, currency=settings.default_currency
        )
        self.db.commit()
        cart = self.carts.get_by_customer_id(customer.id)
        assert cart is not None
        return self._to_cart_response(cart)

    def add_item(
        self,
        customer: Customer,
        payload: CartItemCreate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CartResponse:
        product = self.validator.validate_stock(payload.product_id, payload.quantity)
        cart = self.carts.get_or_create(
            customer.id, currency=settings.default_currency
        )
        existing = self.items.get_by_cart_product(
            cart.id, payload.product_id, include_deleted=True
        )
        if existing is not None:
            if existing.is_deleted:
                self.validator.validate_stock(payload.product_id, payload.quantity)
                existing.is_deleted = False
                existing.is_active = True
                existing.deleted_at = None
                existing.quantity = payload.quantity
                existing.unit_price = product.price
                existing.updated_by = actor_id
            else:
                new_qty = existing.quantity + payload.quantity
                self.validator.validate_stock(payload.product_id, new_qty)
                existing.quantity = new_qty
                existing.unit_price = product.price
                existing.updated_by = actor_id
        else:
            item = CartItem(
                cart_id=cart.id,
                product_id=payload.product_id,
                quantity=payload.quantity,
                unit_price=product.price,
                created_by=actor_id,
                updated_by=actor_id,
            )
            self.items.add(item)
        if cart.currency != settings.default_currency:
            cart.currency = settings.default_currency
        self.db.commit()
        return self.get_cart(customer)

    def update_item(
        self,
        customer: Customer,
        item_id: uuid.UUID,
        payload: CartItemUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CartResponse:
        item = self._owned_item(customer, item_id)
        self.validator.validate_stock(item.product_id, payload.quantity)
        item.quantity = payload.quantity
        if item.product is not None:
            item.unit_price = item.product.price
        item.updated_by = actor_id
        self.db.commit()
        return self.get_cart(customer)

    def remove_item(
        self,
        customer: Customer,
        item_id: uuid.UUID,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CartResponse:
        item = self._owned_item(customer, item_id)
        apply_soft_delete(item)
        if actor_id is not None:
            item.updated_by = actor_id
        self.db.commit()
        return self.get_cart(customer)

    def clear(
        self, customer: Customer, *, actor_id: uuid.UUID | None = None
    ) -> CartResponse:
        cart = self.carts.get_by_customer_id(customer.id)
        if cart is not None:
            for item in list(cart.items or []):
                if not item.is_deleted:
                    apply_soft_delete(item)
                    if actor_id is not None:
                        item.updated_by = actor_id
            self.db.commit()
        return self.get_cart(customer)

    def summary(self, customer: Customer) -> CartSummaryResponse:
        cart = self.carts.get_or_create(
            customer.id, currency=settings.default_currency
        )
        self.db.commit()
        cart = self.carts.get_by_customer_id(customer.id)
        assert cart is not None
        return self.build_summary(cart)

    def build_summary(self, cart: Cart) -> CartSummaryResponse:
        active_items = [i for i in (cart.items or []) if not i.is_deleted]
        item_responses: list[CartItemResponse] = []
        messages: list[str] = []
        subtotal = Decimal("0.00")
        gst = Decimal("0.00")
        total_quantity = 0

        for item in active_items:
            product = item.product
            unit = item.unit_price
            line = (unit * item.quantity).quantize(Decimal("0.01"))
            gst_percent = (
                product.gst_percent if product is not None else Decimal("18")
            )
            line_gst = (line * gst_percent / Decimal("100")).quantize(Decimal("0.01"))
            subtotal += line
            gst += line_gst
            total_quantity += item.quantity

            if product is None or product.is_deleted:
                messages.append(f"Product missing for cart item {item.id}")
            else:
                from app.models.enums import ProductStatus

                if product.status != ProductStatus.ACTIVE or not product.is_active:
                    messages.append(f"{product.name} is no longer available")
                inv = self.inventory.get_by_product_id(product.id)
                available = inv.available if inv else 0
                if available < item.quantity:
                    messages.append(
                        f"{product.name}: only {available} available"
                    )
                if item.quantity > settings.max_cart_item_quantity:
                    messages.append(
                        f"{product.name}: quantity exceeds max "
                        f"{settings.max_cart_item_quantity}"
                    )

            item_responses.append(self._to_item_response(item, line_total=line))

        discount = Decimal("0.00")
        shipping = self.shipping.calculate(subtotal)
        grand_total = (subtotal - discount + gst + shipping).quantize(Decimal("0.01"))

        return CartSummaryResponse(
            items=item_responses,
            subtotal=subtotal.quantize(Decimal("0.01")),
            discount=discount,
            gst=gst,
            shipping=shipping,
            grand_total=grand_total,
            item_count=len(active_items),
            total_quantity=total_quantity,
            currency=cart.currency or settings.default_currency,
            validation_messages=messages,
        )

    def _owned_item(self, customer: Customer, item_id: uuid.UUID) -> CartItem:
        item = self.items.get_by_id(item_id)
        if item is None:
            raise NotFoundException("Cart item not found")
        if item.cart is None or item.cart.customer_id != customer.id:
            raise ForbiddenException("Cart item does not belong to customer")
        return item

    def _to_cart_response(self, cart: Cart) -> CartResponse:
        active = [i for i in (cart.items or []) if not i.is_deleted]
        return CartResponse(
            id=cart.id,
            customer_id=cart.customer_id,
            currency=cart.currency,
            items=[
                self._to_item_response(
                    i,
                    line_total=(i.unit_price * i.quantity).quantize(Decimal("0.01")),
                )
                for i in active
            ],
            created_at=cart.created_at,
            updated_at=cart.updated_at,
        )

    @staticmethod
    def _to_item_response(
        item: CartItem, *, line_total: Decimal | None = None
    ) -> CartItemResponse:
        product = None
        if item.product is not None and not item.product.is_deleted:
            product = CartProductBrief.model_validate(item.product)
        return CartItemResponse(
            id=item.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
            line_total=line_total,
            product=product,
            created_at=item.created_at,
            updated_at=item.updated_at,
        )
