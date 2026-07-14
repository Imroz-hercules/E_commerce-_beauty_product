"""Banner CRUD + public list service."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.models.marketing.banner import Banner
from app.repositories.marketing.banner_repository import BannerRepository
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.marketing.banner import (
    BannerCreate,
    BannerResponse,
    BannerStatusUpdate,
    BannerUpdate,
)
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.marketing.banner_validator import BannerValidator


class BannerService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.banners = BannerRepository(db)
        self.validator = BannerValidator(db)

    def list_admin(
        self, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[BannerResponse], PaginationMeta]:
        rows, total = self.banners.list_paginated(page=page, page_size=page_size)
        return (
            [BannerResponse.model_validate(r) for r in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def list_public(self) -> list[BannerResponse]:
        return [BannerResponse.model_validate(r) for r in self.banners.list_public()]

    def get(self, banner_id: uuid.UUID) -> BannerResponse:
        return BannerResponse.model_validate(self.validator.get_or_404(banner_id))

    def create(
        self, payload: BannerCreate, *, actor_id: uuid.UUID | None = None
    ) -> BannerResponse:
        banner = Banner(
            **payload.model_dump(),
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.banners.add(banner)
        self.db.commit()
        self.db.refresh(banner)
        return BannerResponse.model_validate(banner)

    def update(
        self,
        banner_id: uuid.UUID,
        payload: BannerUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> BannerResponse:
        banner = self.validator.get_or_404(banner_id)
        for key, value in payload.model_dump(exclude_unset=True).items():
            setattr(banner, key, value)
        if actor_id is not None:
            banner.updated_by = actor_id
        self.db.commit()
        self.db.refresh(banner)
        return BannerResponse.model_validate(banner)

    def update_status(
        self,
        banner_id: uuid.UUID,
        payload: BannerStatusUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> BannerResponse:
        banner = self.validator.get_or_404(banner_id)
        banner.is_active = payload.is_active
        if actor_id is not None:
            banner.updated_by = actor_id
        self.db.commit()
        self.db.refresh(banner)
        return BannerResponse.model_validate(banner)

    def delete(
        self, banner_id: uuid.UUID, *, actor_id: uuid.UUID | None = None
    ) -> None:
        banner = self.validator.get_or_404(banner_id)
        apply_soft_delete(banner)
        if actor_id is not None:
            banner.updated_by = actor_id
        self.db.commit()
