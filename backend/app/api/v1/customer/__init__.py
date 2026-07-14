"""Customer storefront API routers."""

from app.api.v1.customer.addresses import router as addresses_router
from app.api.v1.customer.cart import router as cart_router
from app.api.v1.customer.customers import router as customers_router
from app.api.v1.customer.orders import router as orders_router
from app.api.v1.customer.reviews import router as reviews_router
from app.api.v1.customer.wishlist import router as wishlist_router

__all__ = [
    "addresses_router",
    "cart_router",
    "customers_router",
    "orders_router",
    "reviews_router",
    "wishlist_router",
]
