"""Phase 12 - customer numbers, order invoice/payment_status, order_timelines.

Revision ID: 0004_phase12_customer_orders
Revises: 0003_phase11_catalog
Create Date: 2026-07-13

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from app.db.migration_helpers import has_column, has_index, has_table, has_unique_constraint

revision: str = "0004_phase12_customer_orders"
down_revision: str | None = "0003_phase11_catalog"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # --- customers.customer_number ---
    if not has_column("customers", "customer_number"):
        op.add_column(
            "customers",
            sa.Column("customer_number", sa.String(length=32), nullable=True),
        )
        op.execute(
            """
            WITH numbered AS (
                SELECT id,
                       'CUS-' || LPAD(
                           ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC)::text,
                           6,
                           '0'
                       ) AS customer_number
                FROM customers
                WHERE customer_number IS NULL
            )
            UPDATE customers AS c
            SET customer_number = numbered.customer_number
            FROM numbered
            WHERE c.id = numbered.id
            """
        )
    if not has_unique_constraint("customers", "uq_customers_customer_number"):
        op.create_unique_constraint(
            "uq_customers_customer_number", "customers", ["customer_number"]
        )
    if not has_index("customers", "idx_customers_customer_number"):
        op.create_index(
            "idx_customers_customer_number",
            "customers",
            ["customer_number"],
            unique=False,
        )
    if not has_unique_constraint("customers", "uq_customers_user_id"):
        op.create_unique_constraint("uq_customers_user_id", "customers", ["user_id"])
    if not has_index("customers", "idx_customers_user_id"):
        op.create_index("idx_customers_user_id", "customers", ["user_id"], unique=False)

    # --- carts / orders currency default INR ---
    op.alter_column(
        "carts",
        "currency",
        server_default="INR",
        existing_type=sa.String(length=3),
        existing_nullable=False,
    )
    op.alter_column(
        "orders",
        "currency",
        server_default="INR",
        existing_type=sa.String(length=3),
        existing_nullable=False,
    )

    # --- orders.invoice_number + payment_status ---
    if not has_column("orders", "invoice_number"):
        op.add_column(
            "orders",
            sa.Column("invoice_number", sa.String(length=50), nullable=True),
        )
    if not has_unique_constraint("orders", "uq_orders_invoice_number"):
        op.create_unique_constraint(
            "uq_orders_invoice_number", "orders", ["invoice_number"]
        )
    if not has_index("orders", "idx_orders_invoice_number"):
        op.create_index(
            "idx_orders_invoice_number", "orders", ["invoice_number"], unique=False
        )
    if not has_column("orders", "payment_status"):
        op.add_column(
            "orders",
            sa.Column(
                "payment_status",
                sa.String(length=32),
                nullable=False,
                server_default="pending",
            ),
        )
    if not has_index("orders", "idx_orders_payment_status"):
        op.create_index(
            "idx_orders_payment_status", "orders", ["payment_status"], unique=False
        )

    # --- order_timelines ---
    if not has_table("order_timelines"):
        op.create_table(
            "order_timelines",
            sa.Column("id", sa.Uuid(), nullable=False),
            sa.Column(
                "created_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.Column(
                "updated_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.Column(
                "is_active",
                sa.Boolean(),
                server_default="true",
                nullable=False,
            ),
            sa.Column(
                "is_deleted",
                sa.Boolean(),
                server_default="false",
                nullable=False,
            ),
            sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_by", sa.Uuid(), nullable=True),
            sa.Column("updated_by", sa.Uuid(), nullable=True),
            sa.Column("version", sa.Integer(), server_default="1", nullable=False),
            sa.Column("order_id", sa.Uuid(), nullable=False),
            sa.Column("event", sa.String(length=100), nullable=False),
            sa.Column("notes", sa.Text(), nullable=True),
            sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "idx_order_timelines_order_id",
            "order_timelines",
            ["order_id"],
            unique=False,
        )
        op.create_index(
            "idx_order_timelines_created_at",
            "order_timelines",
            ["created_at"],
            unique=False,
        )
        op.create_index(
            "idx_order_timelines_event", "order_timelines", ["event"], unique=False
        )
        op.create_index(
            op.f("ix_order_timelines_created_by"),
            "order_timelines",
            ["created_by"],
            unique=False,
        )
        op.create_index(
            op.f("ix_order_timelines_updated_by"),
            "order_timelines",
            ["updated_by"],
            unique=False,
        )


def downgrade() -> None:
    if has_table("order_timelines"):
        op.drop_index(
            op.f("ix_order_timelines_updated_by"), table_name="order_timelines"
        )
        op.drop_index(
            op.f("ix_order_timelines_created_by"), table_name="order_timelines"
        )
        op.drop_index("idx_order_timelines_event", table_name="order_timelines")
        op.drop_index("idx_order_timelines_created_at", table_name="order_timelines")
        op.drop_index("idx_order_timelines_order_id", table_name="order_timelines")
        op.drop_table("order_timelines")

    if has_index("orders", "idx_orders_payment_status"):
        op.drop_index("idx_orders_payment_status", table_name="orders")
    if has_column("orders", "payment_status"):
        op.drop_column("orders", "payment_status")
    if has_index("orders", "idx_orders_invoice_number"):
        op.drop_index("idx_orders_invoice_number", table_name="orders")
    if has_unique_constraint("orders", "uq_orders_invoice_number"):
        op.drop_constraint("uq_orders_invoice_number", "orders", type_="unique")
    if has_column("orders", "invoice_number"):
        op.drop_column("orders", "invoice_number")

    op.alter_column(
        "orders",
        "currency",
        server_default="USD",
        existing_type=sa.String(length=3),
        existing_nullable=False,
    )
    op.alter_column(
        "carts",
        "currency",
        server_default="USD",
        existing_type=sa.String(length=3),
        existing_nullable=False,
    )

    if has_index("customers", "idx_customers_user_id"):
        op.drop_index("idx_customers_user_id", table_name="customers")
    if has_unique_constraint("customers", "uq_customers_user_id"):
        op.drop_constraint("uq_customers_user_id", "customers", type_="unique")
    if has_index("customers", "idx_customers_customer_number"):
        op.drop_index("idx_customers_customer_number", table_name="customers")
    if has_unique_constraint("customers", "uq_customers_customer_number"):
        op.drop_constraint("uq_customers_customer_number", "customers", type_="unique")
    if has_column("customers", "customer_number"):
        op.drop_column("customers", "customer_number")
