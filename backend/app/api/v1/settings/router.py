"""Settings API routes."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends

from app.api import success_response
from app.dependencies import DbSession, require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.schemas.settings.setting import SettingResponse, SettingsBulkUpdate
from app.security.permissions import Permission
from app.services.settings.settings_service import SettingsService

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=APIResponse[list[SettingResponse]])
def list_settings(
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.SETTINGS_UPDATE))],
) -> APIResponse[list[SettingResponse]]:
    data = SettingsService(db).get_all()
    return success_response(data, message="Settings fetched successfully")


@router.get("/{group}", response_model=APIResponse[list[SettingResponse]])
def list_settings_group(
    group: str,
    db: DbSession,
    _: Annotated[User, Depends(require_permission(Permission.SETTINGS_UPDATE))],
) -> APIResponse[list[SettingResponse]]:
    data = SettingsService(db).get_group(group)
    return success_response(data, message="Settings group fetched successfully")


@router.put("", response_model=APIResponse[list[SettingResponse]])
def upsert_settings(
    payload: SettingsBulkUpdate,
    db: DbSession,
    user: Annotated[User, Depends(require_permission(Permission.SETTINGS_UPDATE))],
) -> APIResponse[list[SettingResponse]]:
    data = SettingsService(db).upsert_many(
        payload.values, actor_id=user.id, group_name=payload.group_name
    )
    return success_response(data, message="Settings updated successfully")
