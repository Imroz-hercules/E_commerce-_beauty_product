"""Settings schemas."""

from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class SettingResponse(BaseModel):
    id: UUID
    key: str
    value: str | None = None
    group_name: str
    description: str | None = None
    value_type: str = "string"
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class SettingUpsert(BaseModel):
    key: str
    value: str | None = None
    group_name: str | None = None
    description: str | None = None
    value_type: str | None = None


class SettingsBulkUpdate(BaseModel):
    """Bulk upsert as a flat key→value map (optional group override)."""

    values: dict[str, str | None] = Field(default_factory=dict)
    group_name: str | None = None
