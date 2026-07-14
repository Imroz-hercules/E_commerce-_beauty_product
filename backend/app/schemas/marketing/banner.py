"""Banner schemas."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.enums import BannerPosition, BannerType


class BannerBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    subtitle: str | None = None
    image_url: str = Field(..., min_length=1, max_length=500)
    href: str | None = None
    banner_type: BannerType = BannerType.HOMEPAGE
    position: BannerPosition = BannerPosition.HOME_HERO
    sort_order: int = 0
    priority: int = 0
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    is_active: bool = True


class BannerCreate(BannerBase):
    pass


class BannerUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    subtitle: str | None = None
    image_url: str | None = Field(default=None, min_length=1, max_length=500)
    href: str | None = None
    banner_type: BannerType | None = None
    position: BannerPosition | None = None
    sort_order: int | None = None
    priority: int | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    is_active: bool | None = None


class BannerStatusUpdate(BaseModel):
    is_active: bool


class BannerResponse(BannerBase):
    id: UUID
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}
