"""Marketing API package."""

from app.api.v1.marketing.banners import router as banners_router
from app.api.v1.marketing.coupons import router as coupons_router

__all__ = ["banners_router", "coupons_router"]
