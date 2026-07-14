"""Category request/response schemas."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    slug: str | None = Field(default=None, max_length=150)
    description: str | None = None
    image_url: str | None = Field(default=None, max_length=500)
    icon: str | None = Field(default=None, max_length=100)
    seo_title: str | None = Field(default=None, max_length=200)
    seo_description: str | None = Field(default=None, max_length=500)
    sort_order: int = 0
    parent_id: uuid.UUID | None = None
    is_active: bool = True


class CategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    slug: str | None = Field(default=None, max_length=150)
    description: str | None = None
    image_url: str | None = Field(default=None, max_length=500)
    icon: str | None = Field(default=None, max_length=100)
    seo_title: str | None = Field(default=None, max_length=200)
    seo_description: str | None = Field(default=None, max_length=500)
    sort_order: int | None = None
    parent_id: uuid.UUID | None = None
    is_active: bool | None = None


class CategoryStatusUpdate(BaseModel):
    is_active: bool


class CategorySortOrderUpdate(BaseModel):
    sort_order: int


class CategoryResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    description: str | None = None
    image_url: str | None = None
    icon: str | None = None
    seo_title: str | None = None
    seo_description: str | None = None
    sort_order: int
    parent_id: uuid.UUID | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
