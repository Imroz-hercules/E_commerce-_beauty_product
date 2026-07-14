"""Settings repository."""

from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.system.setting import Setting
from app.repositories.base import BaseRepository


class SettingRepository(BaseRepository[Setting]):
    def __init__(self, db: Session) -> None:
        super().__init__(db, Setting)

    def get_by_key(self, key: str) -> Setting | None:
        statement = select(Setting).where(
            Setting.key == key,
            Setting.is_deleted.is_(False),
        )
        return self.db.scalars(statement).first()

    def list_all(self) -> list[Setting]:
        statement = (
            select(Setting)
            .where(Setting.is_deleted.is_(False))
            .order_by(Setting.group_name, Setting.key)
        )
        return list(self.db.scalars(statement).all())

    def list_by_group(self, group_name: str) -> list[Setting]:
        statement = (
            select(Setting)
            .where(
                Setting.group_name == group_name,
                Setting.is_deleted.is_(False),
            )
            .order_by(Setting.key)
        )
        return list(self.db.scalars(statement).all())

    def count_active(self) -> int:
        statement = select(Setting).where(Setting.is_deleted.is_(False))
        return len(list(self.db.scalars(statement).all()))
