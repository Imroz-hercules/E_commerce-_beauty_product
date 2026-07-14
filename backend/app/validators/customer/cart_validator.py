"""Cart stock / quantity validators."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.core.config import settings
from app.exceptions.base import BusinessException, NotFoundException, ValidationException
from app.models.catalog.product import Product
from app.models.enums import ProductStatus
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.repositories.catalog.product_repository import ProductRepository


class CartValidator:
    def __init__(self, db: Session) -> None:
        self.products = ProductRepository(db)
        self.inventory = InventoryRepository(db)

    def validate_quantity(self, quantity: int) -> None:
        if quantity < 1:
            raise ValidationException("Quantity must be at least 1")
        if quantity > settings.max_cart_item_quantity:
            raise ValidationException(
                f"Quantity cannot exceed {settings.max_cart_item_quantity}"
            )

    def get_active_product(self, product_id: uuid.UUID) -> Product:
        product = self.products.get_by_id(product_id)
        if product is None:
            raise NotFoundException("Product not found")
        if product.status != ProductStatus.ACTIVE or not product.is_active:
            raise BusinessException("Product is not available")
        return product

    def validate_stock(self, product_id: uuid.UUID, quantity: int) -> Product:
        self.validate_quantity(quantity)
        product = self.get_active_product(product_id)
        inventory = self.inventory.get_by_product_id(product_id)
        available = inventory.available if inventory is not None else 0
        if available < quantity:
            raise BusinessException(
                f"Insufficient stock for product (available: {available})"
            )
        return product
