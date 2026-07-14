"""Product image repository."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.catalog.product import ProductImage
from app.repositories.base import BaseRepository


class ProductImageRepository(BaseRepository[ProductImage]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, ProductImage)

    def get_by_id(self, image_id: uuid.UUID) -> ProductImage | None:
        statement = select(ProductImage).where(
            ProductImage.id == image_id,
            ProductImage.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_for_product(self, product_id: uuid.UUID) -> list[ProductImage]:
        statement = (
            select(ProductImage)
            .where(
                ProductImage.product_id == product_id,
                ProductImage.is_deleted.is_(False),
            )
            .order_by(ProductImage.sort_order.asc())
        )
        return list(self.db.scalars(statement).all())

    def clear_primary(self, product_id: uuid.UUID) -> None:
        images = self.list_for_product(product_id)
        for image in images:
            image.is_primary = False
        self.db.flush()
