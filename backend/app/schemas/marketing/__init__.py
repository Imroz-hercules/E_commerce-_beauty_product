"""Marketing schemas package."""

from app.schemas.marketing.banner import (
    BannerCreate,
    BannerResponse,
    BannerStatusUpdate,
    BannerUpdate,
)
from app.schemas.marketing.coupon import (
    CouponBrief,
    CouponCreate,
    CouponResponse,
    CouponUpdate,
    CouponValidateRequest,
    CouponValidateResponse,
)

__all__ = [
    "BannerCreate",
    "BannerResponse",
    "BannerStatusUpdate",
    "BannerUpdate",
    "CouponBrief",
    "CouponCreate",
    "CouponResponse",
    "CouponUpdate",
    "CouponValidateRequest",
    "CouponValidateResponse",
]
