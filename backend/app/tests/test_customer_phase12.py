"""Phase 12 customer / cart / order tests."""

from __future__ import annotations

import uuid
from collections.abc import Generator
from datetime import date
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.config import Settings, settings
from app.db.database import SessionLocal, check_database_connection
from app.db.seed_rbac import seed_rbac
from app.main import create_app
from app.models.catalog.brand import Brand
from app.models.catalog.category import Category
from app.models.catalog.product import Product
from app.models.enums import OrderStatus, ProductStatus, ReviewStatus
from app.models.inventory.inventory import Inventory
from app.models.order.order import Order
from app.models.review.review import Review
from app.schemas.catalog.product import ProductCreate, ProductStockUpdate
from app.services.catalog.product_service import ProductService
from app.services.customer.order_service import format_daily_number
from app.services.customer.shipping_service import ShippingService


def test_shipping_free_at_threshold() -> None:
    cfg = Settings(
        free_shipping_threshold=Decimal("999"),
        standard_shipping_amount=Decimal("49"),
    )
    service = ShippingService(cfg)
    assert service.calculate(Decimal("998.99")) == Decimal("49")
    assert service.calculate(Decimal("999")) == Decimal("0.00")
    assert service.calculate(Decimal("1500")) == Decimal("0.00")


def test_order_number_format_helper() -> None:
    day = date(2026, 7, 13)
    assert format_daily_number("ORD", day, 1) == "ORD-20260713-000001"
    assert format_daily_number("INV", day, 42) == "INV-20260713-000042"


@pytest.fixture()
def pg_session() -> Generator[tuple[Session, list[tuple[type, uuid.UUID]]]]:
    if not check_database_connection():
        pytest.skip("PostgreSQL not available")
    session = SessionLocal()
    created: list[tuple[type, uuid.UUID]] = []
    try:
        yield session, created
    finally:
        session.rollback()
        # Delete dependent rows first (reviews, order items via orders, etc.)
        for model, entity_id in reversed(created):
            try:
                row = session.get(model, entity_id)
                if row is not None:
                    session.delete(row)
                    session.flush()
            except Exception:
                session.rollback()
        try:
            session.commit()
        except Exception:
            session.rollback()
        session.close()


@pytest.mark.skipif(
    not check_database_connection(),
    reason="Requires Postgres",
)
def test_register_cart_order_cancel_review_flow(pg_session) -> None:
    session, created = pg_session
    seed_rbac(session)
    session.commit()

    suffix = uuid.uuid4().hex[:8]
    email = f"cust_{suffix}@example.com"
    password = "Secure1!"

    app = create_app()
    with TestClient(app) as client:
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "name": "Ada Lovelace",
                "email": email,
                "password": password,
                "phone": "9999999999",
            },
        )
        assert reg.status_code == 201, reg.text
        token = reg.json()["data"]["tokens"]["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        me = client.get("/api/v1/customers/me", headers=headers)
        assert me.status_code == 200, me.text
        customer_data = me.json()["data"]
        assert customer_data["customer_number"].startswith("CUS-")
        assert customer_data["email"] == email
        created.append(
            (
                __import__(
                    "app.models.customer.customer", fromlist=["Customer"]
                ).Customer,
                uuid.UUID(customer_data["id"]),
            )
        )

        # Seed product + stock via service
        cat = Category(name=f"Cat {suffix}", slug=f"cat-{suffix}")
        brand = Brand(name=f"Brand {suffix}", slug=f"brand-{suffix}")
        session.add_all([cat, brand])
        session.flush()
        created.append((Category, cat.id))
        created.append((Brand, brand.id))

        product = ProductService(session).create(
            ProductCreate(
                name=f"Serum {suffix}",
                sku=f"SKU-{suffix}",
                price=Decimal("500.00"),
                mrp=Decimal("600.00"),
                gst_percent=Decimal("18"),
                category_id=cat.id,
                brand_id=brand.id,
                status=ProductStatus.ACTIVE,
            )
        )
        created.append((Product, product.id))
        inv = session.scalars(
            select(Inventory).where(Inventory.product_id == product.id)
        ).one()
        created.append((Inventory, inv.id))
        ProductService(session).update_stock(
            product.id,
            ProductStockUpdate(quantity=20, reserved_quantity=0),
        )

        addr = client.post(
            "/api/v1/addresses",
            headers=headers,
            json={
                "full_name": "Ada Lovelace",
                "line1": "42 Computing Lane",
                "city": "Mumbai",
                "postal_code": "400001",
                "country": "IN",
                "address_type": "shipping",
                "is_default": True,
            },
        )
        assert addr.status_code == 201, addr.text
        address_id = addr.json()["data"]["id"]

        add_cart = client.post(
            "/api/v1/cart/items",
            headers=headers,
            json={"product_id": str(product.id), "quantity": 2},
        )
        assert add_cart.status_code == 200, add_cart.text

        summary = client.get("/api/v1/cart/summary", headers=headers)
        assert summary.status_code == 200, summary.text
        sdata = summary.json()["data"]
        assert sdata["currency"] == settings.default_currency
        assert sdata["item_count"] == 1
        assert sdata["total_quantity"] == 2
        assert Decimal(str(sdata["subtotal"])) == Decimal("1000.00")
        # free shipping at >= 999
        assert Decimal(str(sdata["shipping"])) == Decimal("0.00")
        assert not sdata["validation_messages"]

        order_resp = client.post(
            "/api/v1/orders",
            headers=headers,
            json={
                "shipping_address_id": address_id,
                "coupon_code": "SAVE10",
                "notes": "leave at door",
            },
        )
        assert order_resp.status_code == 201, order_resp.text
        order = order_resp.json()["data"]
        assert order["order_number"].startswith("ORD-")
        assert order["invoice_number"].startswith("INV-")
        assert order["payment_status"] == "pending"
        assert order["status"] == OrderStatus.PENDING.value
        assert order["coupon_code"] == "SAVE10"
        order_id = order["id"]
        created.append((Order, uuid.UUID(order_id)))

        # Cart cleared
        cart = client.get("/api/v1/cart", headers=headers)
        assert cart.status_code == 200
        assert cart.json()["data"]["items"] == []

        # Inventory reserved
        session.expire_all()
        inv = session.scalars(
            select(Inventory).where(Inventory.product_id == product.id)
        ).one()
        assert inv.reserved == 2
        assert inv.available == 18

        cancel = client.patch(
            f"/api/v1/orders/{order_id}/cancel", headers=headers
        )
        assert cancel.status_code == 200, cancel.text
        assert cancel.json()["data"]["status"] == OrderStatus.CANCELLED.value

        session.expire_all()
        inv = session.scalars(
            select(Inventory).where(Inventory.product_id == product.id)
        ).one()
        assert inv.reserved == 0
        assert inv.available == 20

        # Review requires delivered — should fail
        review_fail = client.post(
            "/api/v1/reviews",
            headers=headers,
            json={
                "product_id": str(product.id),
                "rating": 5,
                "body": "Great product",
            },
        )
        assert review_fail.status_code == 400

        # Manually mark delivered then review succeeds
        from app.models.order.order import Order as OrderModel

        db_order = session.get(OrderModel, uuid.UUID(order_id))
        assert db_order is not None
        db_order.status = OrderStatus.DELIVERED
        session.commit()

        review_ok = client.post(
            "/api/v1/reviews",
            headers=headers,
            json={
                "product_id": str(product.id),
                "rating": 5,
                "title": "Loved it",
                "body": "Great product",
            },
        )
        assert review_ok.status_code == 201, review_ok.text
        assert review_ok.json()["data"]["status"] == ReviewStatus.PENDING.value
        assert review_ok.json()["data"]["is_verified_purchase"] is True
        review_id = uuid.UUID(review_ok.json()["data"]["id"])
        created.append((Review, review_id))

        # Public approved list empty while pending
        public = client.get(f"/api/v1/reviews/product/{product.id}")
        assert public.status_code == 200
        assert public.json()["data"] == []

        dash = client.get("/api/v1/customers/me/dashboard", headers=headers)
        assert dash.status_code == 200
        ddata = dash.json()["data"]
        assert ddata["address_count"] >= 1
        assert "account_completion" in ddata

        # Hard-delete review before product teardown (product_id is NOT NULL)
        session.execute(delete(Review).where(Review.id == review_id))
        session.commit()
        created[:] = [(m, i) for m, i in created if not (m is Review and i == review_id)]
