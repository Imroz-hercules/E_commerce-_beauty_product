"""Idempotent helpers for Alembic upgrades.

0002 uses Base.metadata.create_all() with the *current* models, so on a fresh
database later revisions often find columns/tables already present. These
helpers let 0003+ no-op safely when the object already exists.

Uses information_schema / pg_catalog (not SQLAlchemy Inspector) so results
are not affected by reflection cache within a migration transaction.
"""

from __future__ import annotations

from alembic import op
from sqlalchemy import text


def has_table(table: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text(
            """
            SELECT 1
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = :table
            """
        ),
        {"table": table},
    ).first()
    return row is not None


def has_column(table: str, column: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text(
            """
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = :table
              AND column_name = :column
            """
        ),
        {"table": table, "column": column},
    ).first()
    return row is not None


def has_index(table: str, name: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text(
            """
            SELECT 1
            FROM pg_indexes
            WHERE schemaname = 'public'
              AND tablename = :table
              AND indexname = :name
            """
        ),
        {"table": table, "name": name},
    ).first()
    return row is not None


def has_unique_constraint(table: str, name: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text(
            """
            SELECT 1
            FROM pg_constraint c
            JOIN pg_class t ON c.conrelid = t.oid
            JOIN pg_namespace n ON t.relnamespace = n.oid
            WHERE n.nspname = 'public'
              AND t.relname = :table
              AND c.conname = :name
              AND c.contype = 'u'
            """
        ),
        {"table": table, "name": name},
    ).first()
    return row is not None


def has_enum_label(type_name: str, label: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text(
            """
            SELECT 1
            FROM pg_enum e
            JOIN pg_type t ON e.enumtypid = t.oid
            WHERE t.typname = :type_name AND e.enumlabel = :label
            """
        ),
        {"type_name": type_name, "label": label},
    ).first()
    return row is not None


def enum_type_exists(type_name: str) -> bool:
    bind = op.get_bind()
    row = bind.execute(
        text("SELECT 1 FROM pg_type WHERE typname = :type_name"),
        {"type_name": type_name},
    ).first()
    return row is not None
