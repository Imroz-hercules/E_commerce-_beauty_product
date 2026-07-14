"""Catalog unit and integration tests."""

from __future__ import annotations

import uuid
from collections.abc import Generator
from decimal import Decimal

import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import SessionLocal, check_database_connection
from app.exceptions.base import ConflictException, ValidationException
from app.models.catalog.brand import Brand
from app.models.catalog.category import Category
from app.models.catalog.product import Product
from app.models.enums import ProductStatus
from app.models.inventory.inventory import Inventory
from app.schemas.catalog.product import ProductCreate, ProductStockUpdate
from app.services.catalog.product_service import ProductService
from app.services.catalog.trending_service import TrendingService
from app.utils.slug import SlugService
from app.validators.catalog.product_validator import ProductValidator


def test_slug_service_unique_suffix() -> None:
    existing = {"lipstick", "lipstick-2"}

    def exists(slug: str) -> bool:
        return slug in existing

    assert SlugService.generate("Lipstick!", exists=exists) == "lipstick-3"
    assert SlugService.generate("Serum", exists=exists) == "serum"


def test_trending_service_best_seller_boosts_score() -> None:
    product_plain = Product(
        name="A",
        slug="a",
        sku="A1",
        price=Decimal("10"),
        mrp=Decimal("12"),
        is_best_seller=False,
    )
    product_best = Product(
        name="B",
        slug="b",
        sku="B1",
        price=Decimal("10"),
        mrp=Decimal("12"),
        is_best_seller=True,
    )
    # Bypass full persistence — set created_at manually via object attrs used by scorer
    from app.utils.helpers import utc_now

    now = utc_now()
    product_plain.created_at = now
    product_best.created_at = now

    service = TrendingService()
    plain = service.score(product_plain, review_count=1, avg_rating=4.0)
    best = service.score(product_best, review_count=1, avg_rating=4.0)
    assert best > plain


def test_product_validator_rejects_bad_gst() -> None:
    with pytest.raises(ValidationException):
        ProductValidator._validate_pricing(
            Decimal("10"), Decimal("20"), Decimal("150")
        )


def test_product_validator_rejects_price_over_mrp() -> None:
    with pytest.raises(ValidationException):
        ProductValidator._validate_pricing(
            Decimal("30"), Decimal("20"), Decimal("18")
        )


@pytest.fixture()
def pg_session() -> Generator[Session]:
    if not check_database_connection():
        pytest.skip("PostgreSQL not available")
    session = SessionLocal()
    created: list[tuple[type, uuid.UUID]] = []
    try:
        yield session, created
    finally:
        session.rollback()
        for model, entity_id in reversed(created):
            row = session.get(model, entity_id)
            if row is not None:
                session.delete(row)
        session.commit()
        session.close()


@pytest.mark.skipif(
    "5435" not in settings.database_url and not check_database_connection(),
    reason="Requires Postgres beauty_shop",
)
def test_product_create_inventory_and_stock(pg_session) -> None:
    session, created = pg_session
    suffix = uuid.uuid4().hex[:8]
    category = Category(name=f"Cat {suffix}", slug=f"cat-{suffix}")
    brand = Brand(name=f"Brand {suffix}", slug=f"brand-{suffix}")
    session.add(category)
    session.add(brand)
    session.flush()
    created.append((Category, category.id))
    created.append((Brand, brand.id))

    service = ProductService(session)
    product = service.create(
        ProductCreate(
            name=f"Lipstick {suffix}",
            sku=f"SKU-{suffix}",
            price=Decimal("299.00"),
            mrp=Decimal("399.00"),
            category_id=category.id,
            brand_id=brand.id,
            status=ProductStatus.ACTIVE,
        )
    )
    created.append((Product, product.id))
    # inventory row
    inv = session.scalars(
        select(Inventory).where(Inventory.product_id == product.id)
    ).one()
    created.append((Inventory, inv.id))
    assert inv.stock == 0
    assert product.inventory is not None
    assert product.inventory.quantity == 0

    updated = service.update_stock(
        product.id,
        ProductStockUpdate(quantity=25, reserved_quantity=5, low_stock_threshold=3),
    )
    assert updated.inventory is not None
    assert updated.inventory.quantity == 25
    assert updated.inventory.reserved_quantity == 5
    assert updated.inventory.available_quantity == 20


@pytest.mark.skipif(
    not check_database_connection(),
    reason="Requires Postgres",
)
def test_category_delete_conflict_when_products_exist(pg_session) -> None:
    session, created = pg_session
    suffix = uuid.uuid4().hex[:8]
    from app.schemas.catalog.category import CategoryCreate
    from app.services.catalog.category_service import CategoryService

    cat_svc = CategoryService(session)
    category = cat_svc.create(CategoryCreate(name=f"Locked {suffix}"))
    created.append((Category, category.id))

    product = ProductService(session).create(
        ProductCreate(
            name=f"Item {suffix}",
            sku=f"LOCK-{suffix}",
            price=Decimal("10"),
            mrp=Decimal("12"),
            category_id=category.id,
        )
    )
    created.append((Product, product.id))
    inv = session.scalars(
        select(Inventory).where(Inventory.product_id == product.id)
    ).one()
    created.append((Inventory, inv.id))

    with pytest.raises(ConflictException):
        cat_svc.delete(category.id)
