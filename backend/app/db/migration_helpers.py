"""Idempotent helpers for Alembic upgrades.

0002 uses Base.metadata.create_all() with the *current* models, so on a fresh
database later revisions often find columns/tables already present. These
helpers let 0003+ no-op safely when the object already exists.
"""

from __future__ import annotations

from alembic import op
from sqlalchemy import inspect, text


def _inspector():
    return inspect(op.get_bind())


def has_table(table: str) -> bool:
    return table in _inspector().get_table_names()


def has_column(table: str, column: str) -> bool:
    if not has_table(table):
        return False
    return column in {c["name"] for c in _inspector().get_columns(table)}


def has_index(table: str, name: str) -> bool:
    if not has_table(table):
        return False
    return any(ix.get("name") == name for ix in _inspector().get_indexes(table))


def has_unique_constraint(table: str, name: str) -> bool:
    if not has_table(table):
        return False
    return any(
        uq.get("name") == name for uq in _inspector().get_unique_constraints(table)
    )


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
