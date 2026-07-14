"""Media upload API."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.api import success_response
from app.dependencies import require_permission
from app.models.auth.user import User
from app.schemas.common import APIResponse
from app.security.permissions import Permission
from app.services.media.upload_service import MediaUploadService

router = APIRouter(prefix="/media", tags=["Media"])


@router.post("/upload", response_model=APIResponse[dict[str, str]])
async def upload_image(
    _: Annotated[User, Depends(require_permission(Permission.ADMIN_ACCESS))],
    file: UploadFile = File(...),
    folder: str = Form("banners"),
) -> APIResponse[dict[str, str]]:
    data = await MediaUploadService().save_image(file, folder=folder)
    return success_response(data, message="Image uploaded successfully")
