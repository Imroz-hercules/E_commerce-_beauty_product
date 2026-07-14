"""Admin user / role / permission schemas."""

from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class PermissionResponse(BaseModel):
    id: uuid.UUID
    key: str
    label: str
    module: str
    description: str | None = None

    model_config = {"from_attributes": True}


class RoleResponse(BaseModel):
    id: uuid.UUID
    name: str
    slug: str
    description: str | None = None
    role_type: str
    permissions: list[str] = Field(default_factory=list)
    user_count: int = 0
    is_active: bool = True

    model_config = {"from_attributes": True}


class RoleUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    permission_keys: list[str] | None = None


class AdminUserResponse(BaseModel):
    id: uuid.UUID
    email: EmailStr
    first_name: str
    last_name: str
    phone: str | None = None
    avatar_url: str | None = None
    status: str
    role_id: uuid.UUID | None = None
    role_slug: str | None = None
    role_name: str | None = None
    email_verified: bool = False
    last_login_at: datetime | None = None
    created_at: datetime | None = None
    is_active: bool = True

    model_config = {"from_attributes": True}


class AdminUserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    role_slug: str = Field(min_length=1, max_length=100)
    status: str = "active"

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower().strip()

    @field_validator("role_slug")
    @classmethod
    def normalize_slug(cls, value: str) -> str:
        return value.strip().lower()


class AdminUserUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    phone: str | None = Field(default=None, max_length=30)
    avatar_url: str | None = Field(default=None, max_length=500)
    role_slug: str | None = Field(default=None, min_length=1, max_length=100)
    status: str | None = None
    password: str | None = Field(default=None, min_length=8, max_length=128)

    @field_validator("role_slug")
    @classmethod
    def normalize_slug(cls, value: str | None) -> str | None:
        return value.strip().lower() if value else value


class AdminUserStatusUpdate(BaseModel):
    status: str
