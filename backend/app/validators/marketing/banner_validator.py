"""Banner validation."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import NotFoundException
from app.models.marketing.banner import Banner
from app.repositories.marketing.banner_repository import BannerRepository


class BannerValidator:
    def __init__(self, db: Session) -> None:
        self.banners = BannerRepository(db)

    def get_or_404(self, banner_id: uuid.UUID) -> Banner:
        banner = self.banners.get_by_id(banner_id)
        if banner is None:
            raise NotFoundException("Banner not found")
        return banner
