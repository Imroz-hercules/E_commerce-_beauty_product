"""Banner model."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import DateTime, Enum, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.models.base import BaseModel
from app.models.enums import BannerPosition, BannerType


class Banner(BaseModel):
    """Marketing / homepage banner."""

    __tablename__ = "banners"
    __table_args__ = (
        Index("idx_banners_type", "banner_type"),
        Index("idx_banners_position", "position"),
        Index("idx_banners_sort_order", "sort_order"),
        Index("idx_banners_created_at", "created_at"),
    )

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    subtitle: Mapped[str | None] = mapped_column(String(300), nullable=True)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    href: Mapped[str | None] = mapped_column(String(500), nullable=True)
    banner_type: Mapped[BannerType] = mapped_column(
        Enum(BannerType, name="banner_type", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=BannerType.HOMEPAGE,
    )
    position: Mapped[BannerPosition] = mapped_column(
        Enum(
            BannerPosition,
            name="banner_position",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
        default=BannerPosition.HOME_HERO,
    )
    sort_order: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    priority: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
