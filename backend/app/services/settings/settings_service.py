"""Application settings service with in-memory TTL cache."""

from __future__ import annotations

import time
import uuid
from typing import Any

from sqlalchemy.orm import Session

from app.models.system.setting import Setting
from app.repositories.settings.setting_repository import SettingRepository
from app.schemas.settings.setting import SettingResponse, SettingUpsert
from app.services.base import BaseService

DEFAULT_SETTINGS: list[dict[str, str]] = [
    {
        "key": "STORE_NAME",
        "value": "BeautyStore",
        "group_name": "store",
        "description": "Public store name",
        "value_type": "string",
    },
    {
        "key": "FREE_SHIPPING_THRESHOLD",
        "value": "999",
        "group_name": "shipping",
        "description": "Order subtotal for free shipping",
        "value_type": "decimal",
    },
    {
        "key": "STANDARD_SHIPPING",
        "value": "49",
        "group_name": "shipping",
        "description": "Standard shipping amount",
        "value_type": "decimal",
    },
    {
        "key": "GST_PERCENTAGE",
        "value": "18",
        "group_name": "tax",
        "description": "Default GST percentage",
        "value_type": "decimal",
    },
    {
        "key": "MAX_CART_ITEM_QUANTITY",
        "value": "10",
        "group_name": "cart",
        "description": "Max quantity per cart line",
        "value_type": "integer",
    },
    {
        "key": "DEFAULT_CURRENCY",
        "value": "INR",
        "group_name": "store",
        "description": "Default store currency",
        "value_type": "string",
    },
    {
        "key": "CONTACT_EMAIL",
        "value": "support@beautystore.local",
        "group_name": "store",
        "description": "Public contact email",
        "value_type": "string",
    },
]


class SettingsService(BaseService):
    """Key/value settings with a process-local TTL cache (default 60s)."""

    _cache: dict[str, Any] = {}
    _cache_loaded_at: float = 0.0
    _cache_ttl_seconds: float = 60.0

    def __init__(self, db: Session, *, cache_ttl_seconds: float = 60.0) -> None:
        super().__init__(db)
        self.repo = SettingRepository(db)
        self._cache_ttl_seconds = cache_ttl_seconds

    def ensure_defaults(self) -> None:
        if self.repo.count_active() > 0:
            return
        for item in DEFAULT_SETTINGS:
            self.repo.add(
                Setting(
                    key=item["key"],
                    value=item["value"],
                    group_name=item["group_name"],
                    description=item["description"],
                    value_type=item["value_type"],
                )
            )
        self.db.commit()
        self.invalidate_cache()

    def invalidate_cache(self) -> None:
        SettingsService._cache = {}
        SettingsService._cache_loaded_at = 0.0

    def _cache_fresh(self) -> bool:
        if not SettingsService._cache:
            return False
        return (time.monotonic() - SettingsService._cache_loaded_at) < self._cache_ttl_seconds

    def _load_cache(self) -> dict[str, str | None]:
        if self._cache_fresh():
            return SettingsService._cache
        self.ensure_defaults()
        rows = self.repo.list_all()
        SettingsService._cache = {row.key: row.value for row in rows}
        SettingsService._cache_loaded_at = time.monotonic()
        return SettingsService._cache

    def get_value(self, key: str, default: str | None = None) -> str | None:
        cache = self._load_cache()
        return cache.get(key, default)

    def get_all(self) -> list[SettingResponse]:
        self.ensure_defaults()
        return [SettingResponse.model_validate(r) for r in self.repo.list_all()]

    def get_group(self, group_name: str) -> list[SettingResponse]:
        self.ensure_defaults()
        return [
            SettingResponse.model_validate(r) for r in self.repo.list_by_group(group_name)
        ]

    def upsert_many(
        self,
        updates: dict[str, str | None] | list[SettingUpsert],
        *,
        actor_id: uuid.UUID | None = None,
        group_name: str | None = None,
    ) -> list[SettingResponse]:
        self.ensure_defaults()
        if isinstance(updates, dict):
            items = [
                SettingUpsert(key=k, value=v, group_name=group_name)
                for k, v in updates.items()
            ]
        else:
            items = updates

        results: list[Setting] = []
        for item in items:
            row = self.repo.get_by_key(item.key)
            if row is None:
                row = Setting(
                    key=item.key,
                    value=item.value,
                    group_name=item.group_name or group_name or "general",
                    description=item.description,
                    value_type=item.value_type or "string",
                    created_by=actor_id,
                    updated_by=actor_id,
                )
                self.repo.add(row)
            else:
                row.value = item.value
                if item.group_name:
                    row.group_name = item.group_name
                if item.description is not None:
                    row.description = item.description
                if item.value_type:
                    row.value_type = item.value_type
                if actor_id is not None:
                    row.updated_by = actor_id
            results.append(row)

        self.db.commit()
        self.invalidate_cache()
        for row in results:
            self.db.refresh(row)
        return [SettingResponse.model_validate(r) for r in results]
