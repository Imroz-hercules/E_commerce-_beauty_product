"""Script to apply Phase 9 schema when PostgreSQL is available.

Usage (from backend/ with venv active):

    python scripts/apply_phase9_schema.py
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app import models  # noqa: E402, F401
from app.core.config import settings  # noqa: E402
from app.core.logging import configure_logging, get_logger  # noqa: E402
from app.db.database import Base, check_database_connection, engine  # noqa: E402

logger = get_logger(__name__)


def main() -> int:
    configure_logging()
    logger.info("DATABASE_URL host target: %s", settings.database_url.split("@")[-1])
    if not check_database_connection():
        logger.error(
            "Cannot connect to PostgreSQL. Start the server and ensure "
            "database 'beauty_shop' exists, then retry."
        )
        return 1

    Base.metadata.create_all(bind=engine)
    tables = sorted(Base.metadata.tables.keys())
    logger.info("Created/verified %s tables: %s", len(tables), ", ".join(tables))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
