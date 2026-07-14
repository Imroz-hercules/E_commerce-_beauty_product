"""Product image service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException, ValidationException
from app.models.catalog.product import ProductImage
from app.repositories.catalog.product_image_repository import ProductImageRepository
from app.repositories.catalog.product_repository import ProductRepository
from app.schemas.catalog.product import (
    ProductImageCreate,
    ProductImageReorder,
    ProductImageResponse,
    ProductImageUpdate,
)
from app.services.base import BaseService
from app.services.catalog.mappers import image_to_response
from app.utils.helpers import apply_soft_delete


class ProductImageService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.products = ProductRepository(db)
        self.images = ProductImageRepository(db)

    def add(self, product_id: uuid.UUID, payload: ProductImageCreate) -> ProductImageResponse:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")

        if payload.is_thumbnail:
            self.images.clear_primary(product_id)

        image = ProductImage(
            product_id=product_id,
            url=payload.image_url,
            alt_text=payload.alt_text,
            sort_order=payload.display_order,
            is_primary=payload.is_thumbnail,
        )
        self.images.add(image)

        if payload.is_thumbnail:
            product.thumbnail_url = payload.image_url

        self.db.commit()
        self.db.refresh(image)
        return image_to_response(image)

    def update(
        self,
        product_id: uuid.UUID,
        image_id: uuid.UUID,
        payload: ProductImageUpdate,
    ) -> ProductImageResponse:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")
        image = self._get_image(product_id, image_id)

        data = payload.model_dump(exclude_unset=True)
        if "image_url" in data:
            image.url = data.pop("image_url")
        if "display_order" in data:
            image.sort_order = data.pop("display_order")
        if "is_thumbnail" in data:
            is_thumb = data.pop("is_thumbnail")
            if is_thumb:
                self.images.clear_primary(product_id)
                image.is_primary = True
                product.thumbnail_url = image.url
            else:
                image.is_primary = False
        for key, value in data.items():
            setattr(image, key, value)

        self.db.commit()
        self.db.refresh(image)
        return image_to_response(image)

    def delete(self, product_id: uuid.UUID, image_id: uuid.UUID) -> None:
        image = self._get_image(product_id, image_id)
        was_primary = image.is_primary
        apply_soft_delete(image)
        if was_primary:
            product = self.products.get_by_id(product_id, with_details=False)
            if product is not None:
                remaining = self.images.list_for_product(product_id)
                if remaining:
                    remaining[0].is_primary = True
                    product.thumbnail_url = remaining[0].url
                else:
                    product.thumbnail_url = None
        self.db.commit()

    def reorder(
        self, product_id: uuid.UUID, payload: ProductImageReorder
    ) -> list[ProductImageResponse]:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")

        existing = {img.id: img for img in self.images.list_for_product(product_id)}
        if set(payload.image_ids) != set(existing.keys()):
            raise ValidationException("image_ids must include every product image exactly once")

        for index, image_id in enumerate(payload.image_ids):
            existing[image_id].sort_order = index

        self.db.commit()
        return [image_to_response(img) for img in self.images.list_for_product(product_id)]

    def set_thumbnail(
        self, product_id: uuid.UUID, image_id: uuid.UUID
    ) -> ProductImageResponse:
        product = self.products.get_by_id(product_id, with_details=False)
        if product is None:
            raise NotFoundException("Product not found")
        image = self._get_image(product_id, image_id)
        self.images.clear_primary(product_id)
        image.is_primary = True
        product.thumbnail_url = image.url
        self.db.commit()
        self.db.refresh(image)
        return image_to_response(image)

    def _get_image(self, product_id: uuid.UUID, image_id: uuid.UUID) -> ProductImage:
        image = self.images.get_by_id(image_id)
        if image is None or image.product_id != product_id:
            raise NotFoundException("Product image not found")
        return image
