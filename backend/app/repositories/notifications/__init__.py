"""Notification repositories package."""

from app.repositories.notifications.email_template_repository import EmailTemplateRepository
from app.repositories.notifications.notification_repository import NotificationRepository

__all__ = ["EmailTemplateRepository", "NotificationRepository"]
