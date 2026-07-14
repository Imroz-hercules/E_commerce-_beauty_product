"""Local media upload service."""

from __future__ import annotations

import uuid
from pathlib import Path

from fastapi import UploadFile

from app.core.config import settings
from app.exceptions.base import ValidationException
from app.utils.helpers import ensure_directory, utc_now

ALLOWED_CONTENT_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

# Always resolve relative to the backend package root (…/backend), not process CWD.
_BACKEND_ROOT = Path(__file__).resolve().parents[3]


def upload_root() -> Path:
    configured = Path(settings.upload_directory)
    if configured.is_absolute():
        return configured
    return (_BACKEND_ROOT / configured).resolve()


class MediaUploadService:
    async def save_image(self, file: UploadFile, *, folder: str = "banners") -> dict[str, str]:
        content_type = (file.content_type or "").lower()
        extension = ALLOWED_CONTENT_TYPES.get(content_type)
        if extension is None:
            raise ValidationException(
                "Unsupported image type. Use JPEG, PNG, WebP, or GIF.",
                errors=[{"field": "file", "msg": "invalid_content_type"}],
            )

        safe_folder = "".join(ch for ch in folder if ch.isalnum() or ch in ("-", "_")).strip("_")
        if not safe_folder:
            safe_folder = "misc"

        payload = await file.read()
        if not payload:
            raise ValidationException(
                "Empty file uploaded.",
                errors=[{"field": "file", "msg": "empty_file"}],
            )
        if len(payload) > MAX_UPLOAD_BYTES:
            raise ValidationException(
                "Image must be 5 MB or smaller.",
                errors=[{"field": "file", "msg": "file_too_large"}],
            )

        root = upload_root()
        target_dir = ensure_directory(root / safe_folder)
        filename = f"{utc_now().strftime('%Y%m%d')}-{uuid.uuid4().hex}{extension}"
        destination = target_dir / filename
        destination.write_bytes(payload)

        relative_url = f"/uploads/{safe_folder}/{filename}"
        return {
            "url": relative_url,
            "filename": filename,
            "content_type": content_type,
            "folder": safe_folder,
        }
