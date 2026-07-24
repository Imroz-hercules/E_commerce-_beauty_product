"""One-shot database setup for BeautyStore.

Creates the PostgreSQL database (if missing), applies all Alembic migrations,
seeds RBAC roles/permissions, and ensures a default admin user exists.

Usage (from backend/ with venv active and .env configured):

    python scripts/setup_database.py

Optional flags:

    --skip-admin     Do not create/update the default admin user
    --reset-admin    Reset the default admin password to ADMIN_PASSWORD

Environment (from .env or process env):

    DATABASE_URL          Required — e.g. postgresql+psycopg://user:pass@127.0.0.1:5432/beauty_shop
    ADMIN_EMAIL           Default: admin@beautystore.local
    ADMIN_PASSWORD        Default: Admin@12345  (must meet password policy)
    ADMIN_FIRST_NAME      Default: Admin
    ADMIN_LAST_NAME       Default: User
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

# Load .env before importing app settings helpers that may cache values.
from dotenv import load_dotenv

load_dotenv(ROOT / ".env")


def _database_url() -> str:
    from app.core.config import settings

    return settings.database_url


def _parse_url(url: str) -> dict[str, str | int]:
    """Parse SQLAlchemy-style URL into connection parts."""
    # sqlalchemy: postgresql+psycopg://user:pass@host:port/db?sslmode=prefer
    normalized = url.replace("postgresql+psycopg://", "postgresql://", 1)
    normalized = normalized.replace("postgresql+psycopg2://", "postgresql://", 1)
    parsed = urlparse(normalized)
    if parsed.scheme not in {"postgresql", "postgres"}:
        raise ValueError(f"Unsupported DATABASE_URL scheme: {parsed.scheme}")

    db_name = (parsed.path or "/").lstrip("/").split("?")[0]
    if not db_name:
        raise ValueError("DATABASE_URL must include a database name")

    query = {}
    if parsed.query:
        for part in parsed.query.split("&"):
            if "=" in part:
                key, value = part.split("=", 1)
                query[key] = unquote(value)

    return {
        "host": parsed.hostname or "127.0.0.1",
        "port": int(parsed.port or 5432),
        "user": unquote(parsed.username or "postgres"),
        "password": unquote(parsed.password or ""),
        "dbname": db_name,
        "sslmode": query.get("sslmode", "prefer"),
    }


def ensure_database(parts: dict[str, str | int]) -> None:
    """Create target database if it does not exist."""
    import psycopg

    target = str(parts["dbname"])
    print(f"[1/4] Ensuring database '{target}' exists on {parts['host']}:{parts['port']} ...")

    conninfo = (
        f"host={parts['host']} port={parts['port']} dbname=postgres "
        f"user={parts['user']} password={parts['password']} "
        f"connect_timeout=15 sslmode={parts['sslmode']}"
    )
    with psycopg.connect(conninfo, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (target,))
            if cur.fetchone():
                print(f"      Database '{target}' already exists")
                return
            # Identifier cannot be parameterized; validate safely.
            if not target.replace("_", "").isalnum():
                raise ValueError(f"Unsafe database name: {target}")
            cur.execute(f'CREATE DATABASE "{target}"')
            print(f"      Created database '{target}'")


def run_migrations() -> None:
    """Apply Alembic migrations to head."""
    print("[2/4] Running Alembic migrations (upgrade head) ...")
    result = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=ROOT,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(
            "Alembic migration failed. Check DATABASE_URL and PostgreSQL, then retry."
        )
    print("      Migrations applied successfully")


def seed_rbac() -> dict[str, int]:
    print("[3/4] Seeding RBAC roles and permissions ...")
    from app.db.database import SessionLocal
    from app.db.seed_rbac import seed_rbac as _seed_rbac

    db = SessionLocal()
    try:
        counts = _seed_rbac(db)
    finally:
        db.close()

    print(
        "      RBAC ready — "
        f"permissions={counts['permissions_total']}, roles={counts['roles_total']} "
        f"(new permissions={counts['permissions_created']}, new roles={counts['roles_created']})"
    )
    return counts


def ensure_admin(*, reset_password: bool) -> None:
    """Create default admin staff user if missing."""
    from sqlalchemy import select

    from app.db.database import SessionLocal
    from app.models.auth.role import Role
    from app.models.auth.user import User
    from app.models.enums import UserStatus
    from app.security.password import hash_password, validate_password_strength

    email = os.getenv("ADMIN_EMAIL", "admin@beautystore.local").strip().lower()
    password = os.getenv("ADMIN_PASSWORD", "Admin@12345")
    first_name = os.getenv("ADMIN_FIRST_NAME", "Admin").strip() or "Admin"
    last_name = os.getenv("ADMIN_LAST_NAME", "User").strip() or "User"

    print(f"[4/4] Ensuring admin user '{email}' ...")
    validate_password_strength(password)

    db = SessionLocal()
    try:
        admin_role = db.scalars(select(Role).where(Role.slug == "admin")).first()
        if admin_role is None:
            raise RuntimeError("Admin role missing after RBAC seed")

        user = db.scalars(select(User).where(User.email == email)).first()
        if user is None:
            user = User(
                email=email,
                password_hash=hash_password(password),
                first_name=first_name,
                last_name=last_name,
                status=UserStatus.ACTIVE,
                role_id=admin_role.id,
                email_verified=True,
                is_active=True,
            )
            db.add(user)
            db.commit()
            print(f"      Created admin user '{email}'")
            print(f"      Login password: {password}")
            return

        changed = False
        if user.role_id != admin_role.id:
            user.role_id = admin_role.id
            changed = True
        if user.status != UserStatus.ACTIVE:
            user.status = UserStatus.ACTIVE
            changed = True
        if not user.is_active:
            user.is_active = True
            changed = True
        if reset_password:
            user.password_hash = hash_password(password)
            changed = True
            print(f"      Reset password for '{email}'")
            print(f"      Login password: {password}")

        if changed:
            db.commit()
            print(f"      Updated existing admin user '{email}'")
        else:
            print(f"      Admin user '{email}' already exists (password unchanged)")
    finally:
        db.close()


def verify_connection() -> None:
    from app.db.database import check_database_connection

    if not check_database_connection():
        raise RuntimeError("Cannot connect to target database after creation")


def main() -> int:
    parser = argparse.ArgumentParser(description="BeautyStore one-shot database setup")
    parser.add_argument("--skip-admin", action="store_true", help="Skip default admin user seed")
    parser.add_argument(
        "--reset-admin",
        action="store_true",
        help="Reset default admin password to ADMIN_PASSWORD",
    )
    args = parser.parse_args()

    print("=" * 60)
    print("BeautyStore database setup")
    print("=" * 60)

    try:
        url = _database_url()
        parts = _parse_url(url)
        ensure_database(parts)
        verify_connection()
        run_migrations()
        seed_rbac()
        if not args.skip_admin:
            ensure_admin(reset_password=args.reset_admin)
        else:
            print("[4/4] Skipping admin user (--skip-admin)")
    except Exception as exc:  # noqa: BLE001 — CLI should print a clear failure
        print(f"\nERROR: {exc}", file=sys.stderr)
        return 1

    print("\nDone. Database is ready.")
    print("Next:")
    print("  cd backend")
    print("  .\\.venv\\Scripts\\activate   # Windows")
    print("  uvicorn app.main:app --reload --host 127.0.0.1 --port 8000")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
