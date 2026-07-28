"""Phase 11 catalog - ProductStatus enum: add inactive, retire out_of_stock.

Revision ID: 0003_phase11_catalog
Revises: 0002_phase9_initial_schema
Create Date: 2026-07-13

"""

from collections.abc import Sequence

from alembic import op

from app.db.migration_helpers import enum_type_exists, has_enum_label

revision: str = "0003_phase11_catalog"
down_revision: str | None = "0002_phase9_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Recreate product_status enum: draft, active, inactive, archived."""
    # Fresh installs via 0002 create_all already have the final enum labels.
    if not enum_type_exists("product_status"):
        return
    if has_enum_label("product_status", "inactive") and not has_enum_label(
        "product_status", "out_of_stock"
    ):
        return

    op.execute("ALTER TYPE product_status RENAME TO product_status_old")
    op.execute(
        "CREATE TYPE product_status AS ENUM ('draft', 'active', 'inactive', 'archived')"
    )
    op.execute(
        """
        ALTER TABLE products
        ALTER COLUMN status DROP DEFAULT
        """
    )
    op.execute(
        """
        ALTER TABLE products
        ALTER COLUMN status TYPE product_status
        USING (
            CASE
                WHEN status::text = 'out_of_stock' THEN 'inactive'
                ELSE status::text
            END
        )::product_status
        """
    )
    op.execute(
        "ALTER TABLE products ALTER COLUMN status SET DEFAULT 'draft'::product_status"
    )
    op.execute("DROP TYPE product_status_old")


def downgrade() -> None:
    """Restore product_status including out_of_stock (inactive -> out_of_stock)."""
    if not enum_type_exists("product_status"):
        return
    if has_enum_label("product_status", "out_of_stock"):
        return

    op.execute("ALTER TYPE product_status RENAME TO product_status_old")
    op.execute(
        "CREATE TYPE product_status AS ENUM "
        "('draft', 'active', 'archived', 'out_of_stock')"
    )
    op.execute("ALTER TABLE products ALTER COLUMN status DROP DEFAULT")
    op.execute(
        """
        ALTER TABLE products
        ALTER COLUMN status TYPE product_status
        USING (
            CASE
                WHEN status::text = 'inactive' THEN 'out_of_stock'
                ELSE status::text
            END
        )::product_status
        """
    )
    op.execute(
        "ALTER TABLE products ALTER COLUMN status SET DEFAULT 'draft'::product_status"
    )
    op.execute("DROP TYPE product_status_old")
