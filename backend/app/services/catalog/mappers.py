"""Map catalog ORM entities to API schemas."""

from __future__ import annotations

from app.models.catalog.brand import Brand
from app.models.catalog.category import Category
from app.models.catalog.product import Product, ProductImage
from app.schemas.catalog.brand import BrandResponse
from app.schemas.catalog.category import CategoryResponse
from app.schemas.catalog.product import (
    BrandBrief,
    CategoryBrief,
    InventoryBrief,
    ProductImageResponse,
    ProductResponse,
)


def category_to_response(category: Category) -> CategoryResponse:
    return CategoryResponse.model_validate(category)


def brand_to_response(brand: Brand) -> BrandResponse:
    return BrandResponse.model_validate(brand)


def image_to_response(image: ProductImage) -> ProductImageResponse:
    return ProductImageResponse(
        id=image.id,
        product_id=image.product_id,
        image_url=image.url,
        alt_text=image.alt_text,
        display_order=image.sort_order,
        is_thumbnail=image.is_primary,
        created_at=image.created_at,
        updated_at=image.updated_at,
    )


def product_to_response(product: Product) -> ProductResponse:
    inventory = None
    if product.inventory is not None:
        inv = product.inventory
        inventory = InventoryBrief(
            quantity=inv.stock,
            reserved_quantity=inv.reserved,
            available_quantity=inv.available,
            low_stock_threshold=inv.low_stock_threshold,
        )

    images = [image_to_response(img) for img in (product.images or []) if not img.is_deleted]

    return ProductResponse(
        id=product.id,
        name=product.name,
        slug=product.slug,
        sku=product.sku,
        short_description=product.short_description,
        description=product.description,
        price=product.price,
        mrp=product.mrp,
        discount_percent=product.discount_percent,
        gst_percent=product.gst_percent,
        thumbnail_url=product.thumbnail_url,
        tags=product.tags,
        status=product.status,
        is_featured=product.is_featured,
        is_best_seller=product.is_best_seller,
        is_new_arrival=product.is_new_arrival,
        seo_title=product.seo_title,
        seo_description=product.seo_description,
        weight_grams=product.weight_grams,
        low_stock_threshold=product.low_stock_threshold,
        category_id=product.category_id,
        brand_id=product.brand_id,
        category=CategoryBrief.model_validate(product.category) if product.category else None,
        brand=BrandBrief.model_validate(product.brand) if product.brand else None,
        images=images,
        inventory=inventory,
        is_active=product.is_active,
        created_at=product.created_at,
        updated_at=product.updated_at,
    )
