"""Wishlist item model."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Index, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel

if TYPE_CHECKING:
    from app.models.catalog.product import Product
    from app.models.customer.customer import Customer


class Wishlist(BaseModel):
    """Customer wishlist entry (product bookmark)."""

    __tablename__ = "wishlists"
    __table_args__ = (
        UniqueConstraint("customer_id", "product_id", name="uq_wishlists_customer_product"),
        Index("idx_wishlists_customer_id", "customer_id"),
        Index("idx_wishlists_product_id", "product_id"),
    )

    customer_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False
    )
    product_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("products.id", ondelete="CASCADE"), nullable=False
    )

    customer: Mapped[Customer] = relationship(back_populates="wishlist_items")
    product: Mapped[Product] = relationship()
