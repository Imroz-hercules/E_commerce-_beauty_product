"""Phase 9 initial schema — all BeautyStore tables.

Revision ID: 0002_phase9_initial_schema
Revises:
Create Date: 2026-07-13

"""

from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0002_phase9_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create all Phase 9 tables from SQLAlchemy metadata."""
    from app import models  # noqa: F401
    from app.db.database import Base

    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    """Drop all Phase 9 tables."""
    from app import models  # noqa: F401
    from app.db.database import Base

    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
