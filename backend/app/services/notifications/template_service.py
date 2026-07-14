"""Email template load + simple render."""

from __future__ import annotations

from pathlib import Path
from string import Template

from sqlalchemy.orm import Session

from app.models.enums import EmailTemplateKey
from app.repositories.notifications.email_template_repository import EmailTemplateRepository
from app.services.base import BaseService

TEMPLATES_DIR = Path(__file__).resolve().parents[3] / "templates" / "emails"

DEFAULT_SUBJECTS: dict[str, str] = {
    EmailTemplateKey.ORDER_CONFIRMATION.value: "Order confirmation",
    EmailTemplateKey.ORDER_CANCELLED.value: "Order cancelled",
    EmailTemplateKey.PASSWORD_RESET.value: "Password reset",
    EmailTemplateKey.WELCOME.value: "Welcome to BeautyStore",
    EmailTemplateKey.INVOICE.value: "Your invoice",
}


class TemplateService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.repo = EmailTemplateRepository(db)

    def _file_html(self, key: str) -> str | None:
        path = TEMPLATES_DIR / f"{key}.html"
        if path.is_file():
            return path.read_text(encoding="utf-8")
        return None

    def render(self, key: str | EmailTemplateKey, context: dict | None = None) -> dict[str, str]:
        key_str = key.value if isinstance(key, EmailTemplateKey) else str(key)
        ctx = {k: str(v) for k, v in (context or {}).items()}
        row = self.repo.get_by_key(key_str)
        if row is not None:
            subject = Template(row.subject).safe_substitute(ctx)
            html = Template(row.body_html).safe_substitute(ctx)
            return {"subject": subject, "html": html, "source": "db"}

        html_file = self._file_html(key_str)
        subject = DEFAULT_SUBJECTS.get(key_str, key_str.replace("_", " ").title())
        if html_file is not None:
            return {
                "subject": Template(subject).safe_substitute(ctx),
                "html": Template(html_file).safe_substitute(ctx),
                "source": "file",
            }
        return {
            "subject": subject,
            "html": f"<p>{key_str}</p>",
            "source": "fallback",
        }
