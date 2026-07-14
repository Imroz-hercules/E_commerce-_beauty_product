"""Notifications API routes (staff)."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Query

from app.api import success_response
from app.dependencies import CurrentActiveUser, DbSession
from app.schemas.common import APIResponse
from app.schemas.notifications.notification import NotificationResponse, UnreadCountResponse
from app.services.notifications.notification_service import NotificationService

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("", response_model=APIResponse[list[NotificationResponse]])
def list_notifications(
    db: DbSession,
    user: CurrentActiveUser,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    unread_only: bool = False,
) -> APIResponse[list[NotificationResponse]]:
    data, pagination = NotificationService(db).list_for_user(
        user.id, page=page, page_size=page_size, unread_only=unread_only
    )
    return success_response(
        data, message="Notifications fetched successfully", pagination=pagination
    )


@router.get("/unread-count", response_model=APIResponse[UnreadCountResponse])
def unread_count(
    db: DbSession,
    user: CurrentActiveUser,
) -> APIResponse[UnreadCountResponse]:
    count = NotificationService(db).unread_count(user.id)
    return success_response(
        UnreadCountResponse(count=count), message="Unread count fetched successfully"
    )


@router.patch("/{notification_id}/read", response_model=APIResponse[NotificationResponse])
def mark_read(
    notification_id: uuid.UUID,
    db: DbSession,
    user: CurrentActiveUser,
) -> APIResponse[NotificationResponse]:
    data = NotificationService(db).mark_read(user.id, notification_id)
    return success_response(data, message="Notification marked as read")
