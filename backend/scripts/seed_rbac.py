"""CLI entrypoint: seed RBAC roles and permissions."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.db.database import SessionLocal
from app.db.seed_rbac import seed_rbac


def main() -> None:
    db = SessionLocal()
    try:
        result = seed_rbac(db)
        print("RBAC seed complete:")
        for key, value in result.items():
            print(f"  {key}: {value}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
