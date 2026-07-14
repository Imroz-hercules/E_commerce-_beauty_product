"""Coupon CRUD + validate service."""

from __future__ import annotations

import uuid
from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.marketing.coupon import Coupon
from app.repositories.marketing.coupon_repository import CouponRepository
from app.schemas.common import PaginationMeta, build_pagination
from app.schemas.marketing.coupon import (
    CouponBrief,
    CouponCreate,
    CouponResponse,
    CouponUpdate,
    CouponValidateRequest,
    CouponValidateResponse,
)
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete
from app.validators.marketing.coupon_validator import CouponValidator


class CouponService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.coupons = CouponRepository(db)
        self.validator = CouponValidator(db)

    def list(
        self, *, page: int = 1, page_size: int = 20
    ) -> tuple[list[CouponResponse], PaginationMeta]:
        rows, total = self.coupons.list_paginated(page=page, page_size=page_size)
        return (
            [CouponResponse.model_validate(r) for r in rows],
            build_pagination(page=page, page_size=page_size, total=total),
        )

    def get(self, coupon_id: uuid.UUID) -> CouponResponse:
        return CouponResponse.model_validate(self.validator.get_or_404(coupon_id))

    def create(
        self, payload: CouponCreate, *, actor_id: uuid.UUID | None = None
    ) -> CouponResponse:
        self.validator.validate_create(payload)
        coupon = Coupon(
            **payload.model_dump(),
            code=payload.code.strip().upper(),
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.coupons.add(coupon)
        self.db.commit()
        self.db.refresh(coupon)
        return CouponResponse.model_validate(coupon)

    def update(
        self,
        coupon_id: uuid.UUID,
        payload: CouponUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CouponResponse:
        coupon = self.validator.get_or_404(coupon_id)
        self.validator.validate_update(coupon, payload)
        data = payload.model_dump(exclude_unset=True)
        for key, value in data.items():
            setattr(coupon, key, value)
        if actor_id is not None:
            coupon.updated_by = actor_id
        self.db.commit()
        self.db.refresh(coupon)
        return CouponResponse.model_validate(coupon)

    def delete(
        self, coupon_id: uuid.UUID, *, actor_id: uuid.UUID | None = None
    ) -> None:
        coupon = self.validator.get_or_404(coupon_id)
        apply_soft_delete(coupon)
        if actor_id is not None:
            coupon.updated_by = actor_id
        self.db.commit()

    def validate(self, payload: CouponValidateRequest) -> CouponValidateResponse:
        valid, message, discount, shipping_discount, coupon = (
            self.validator.validate_for_checkout(payload)
        )
        brief = CouponBrief.model_validate(coupon) if coupon is not None else None
        return CouponValidateResponse(
            valid=valid,
            discount=discount if valid else Decimal("0.00"),
            shipping_discount=shipping_discount if valid else None,
            message=message,
            reason=None if valid else message,
            coupon=brief,
        )
