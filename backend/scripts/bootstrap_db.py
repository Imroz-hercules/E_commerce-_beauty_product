"""Create beauty_shop database if missing, then apply Phase 9 schema."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import psycopg

from app.core.config import settings
from app.core.logging import configure_logging, get_logger
from app.db.database import Base, check_database_connection, engine
from app import models  # noqa: F401

logger = get_logger(__name__)


def _admin_conninfo() -> str:
    # Connect to default maintenance DB to CREATE DATABASE
    url = settings.database_url
    # crude replace of db name for admin connection
    if "/beauty_shop" in url:
        return url.replace("/beauty_shop", "/postgres")
    return "postgresql://postgres:Hercules@127.0.0.1:5435/postgres?sslmode=prefer"


def ensure_database() -> None:
    conninfo = (
        "host=127.0.0.1 port=5435 dbname=postgres user=postgres "
        "password=Hercules connect_timeout=10 sslmode=prefer"
    )
    with psycopg.connect(conninfo, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", ("beauty_shop",))
            if cur.fetchone():
                logger.info("Database beauty_shop already exists")
                return
            cur.execute("CREATE DATABASE beauty_shop")
            logger.info("Created database beauty_shop")


def main() -> int:
    configure_logging()
    ensure_database()

    # Clear cached settings/engine is already bound at import — recreate check
    if not check_database_connection():
        logger.error("Still cannot connect to beauty_shop")
        return 1

    Base.metadata.create_all(bind=engine)
    tables = sorted(Base.metadata.tables.keys())
    logger.info("Created/verified %s tables", len(tables))
    for name in tables:
        logger.info("  - %s", name)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
