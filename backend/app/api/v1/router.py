"""Aggregate API v1 routers."""

from fastapi import APIRouter

from app.api.v1.analytics import analytics_router
from app.api.v1.auth.router import router as auth_router
from app.api.v1.billing import billing_router
from app.api.v1.catalog import (
    brands_router,
    categories_router,
    products_router,
    shop_router,
)
from app.api.v1.customer import (
    addresses_router,
    cart_router,
    customers_router,
    orders_router,
    reviews_router,
    wishlist_router,
)
from app.api.v1.inventory import inventory_router
from app.api.v1.marketing import banners_router, coupons_router
from app.api.v1.media import media_router
from app.api.v1.notifications import notifications_router
from app.api.v1.payments import payments_router
from app.api.v1.reports import reports_router
from app.api.v1.settings import settings_router
from app.api.v1.system import router as system_router
from app.api.v1.users import router as users_router

api_router = APIRouter()
api_router.include_router(system_router)

# Auth (Phase 10) + Catalog (Phase 11) + Customer storefront (Phase 12)
# Inventory / Marketing / Reports / Settings / Analytics (Phase 13)
# Payments / Razorpay (Phase 14)
# Users / Roles / Permissions admin
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(categories_router)
api_router.include_router(brands_router)
api_router.include_router(products_router)
api_router.include_router(shop_router)
api_router.include_router(inventory_router)
api_router.include_router(customers_router)
api_router.include_router(addresses_router)
api_router.include_router(wishlist_router)
api_router.include_router(cart_router)
api_router.include_router(orders_router)
api_router.include_router(payments_router)
api_router.include_router(billing_router)
api_router.include_router(reviews_router)
api_router.include_router(coupons_router)
api_router.include_router(banners_router)
api_router.include_router(reports_router)
api_router.include_router(settings_router)
api_router.include_router(analytics_router)
api_router.include_router(notifications_router)
api_router.include_router(media_router)
