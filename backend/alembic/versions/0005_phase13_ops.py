"""Phase 13 - inventory history refs, coupons scope, banners priority, ops tables.

Revision ID: 0005_phase13_ops
Revises: 0004_phase12_customer_orders
Create Date: 2026-07-13

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

from app.db.migration_helpers import has_column, has_index, has_table

revision: str = "0005_phase13_ops"
down_revision: str | None = "0004_phase12_customer_orders"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # --- inventory_history reference_type / reference_id ---
    if not has_column("inventory_history", "reference_type"):
        op.add_column(
            "inventory_history",
            sa.Column("reference_type", sa.String(length=50), nullable=True),
        )
    if not has_column("inventory_history", "reference_id"):
        op.add_column(
            "inventory_history",
            sa.Column("reference_id", sa.Uuid(), nullable=True),
        )
    if not has_index("inventory_history", "idx_inventory_history_reference_type"):
        op.create_index(
            "idx_inventory_history_reference_type",
            "inventory_history",
            ["reference_type"],
            unique=False,
        )

    # --- coupons phase 13 columns ---
    if not has_column("coupons", "max_discount"):
        op.add_column(
            "coupons",
            sa.Column("max_discount", sa.Numeric(precision=12, scale=2), nullable=True),
        )
    if not has_column("coupons", "scope"):
        op.add_column(
            "coupons",
            sa.Column(
                "scope",
                sa.String(length=50),
                nullable=False,
                server_default="store",
            ),
        )
    if not has_column("coupons", "applicable_product_ids"):
        op.add_column(
            "coupons",
            sa.Column(
                "applicable_product_ids",
                postgresql.ARRAY(sa.Uuid()),
                nullable=True,
            ),
        )
    if not has_column("coupons", "applicable_category_ids"):
        op.add_column(
            "coupons",
            sa.Column(
                "applicable_category_ids",
                postgresql.ARRAY(sa.Uuid()),
                nullable=True,
            ),
        )
    if not has_column("coupons", "applicable_brand_ids"):
        op.add_column(
            "coupons",
            sa.Column(
                "applicable_brand_ids",
                postgresql.ARRAY(sa.Uuid()),
                nullable=True,
            ),
        )
    if not has_column("coupons", "first_order_only"):
        op.add_column(
            "coupons",
            sa.Column(
                "first_order_only",
                sa.Boolean(),
                nullable=False,
                server_default="false",
            ),
        )
    if not has_column("coupons", "customer_group"):
        op.add_column(
            "coupons",
            sa.Column("customer_group", sa.String(length=50), nullable=True),
        )

    # --- banners.priority ---
    if not has_column("banners", "priority"):
        op.add_column(
            "banners",
            sa.Column("priority", sa.Integer(), nullable=False, server_default="0"),
        )

    # --- email_templates ---
    if not has_table("email_templates"):
        op.create_table(
            "email_templates",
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
            sa.Column("key", sa.String(length=100), nullable=False),
            sa.Column("subject", sa.String(length=255), nullable=False),
            sa.Column("body_html", sa.Text(), nullable=False),
            sa.Column("body_text", sa.Text(), nullable=True),
            sa.Column("description", sa.String(length=500), nullable=True),
            sa.PrimaryKeyConstraint("id"),
            sa.UniqueConstraint("key", name="uq_email_templates_key"),
        )
        op.create_index(
            "idx_email_templates_key", "email_templates", ["key"], unique=False
        )

    # --- notifications ---
    if not has_table("notifications"):
        op.create_table(
            "notifications",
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
            sa.Column("type", sa.String(length=50), nullable=False),
            sa.Column("title", sa.String(length=255), nullable=False),
            sa.Column("body", sa.Text(), nullable=False),
            sa.Column(
                "payload_json", postgresql.JSONB(astext_type=sa.Text()), nullable=True
            ),
            sa.Column(
                "is_read",
                sa.Boolean(),
                server_default="false",
                nullable=False,
            ),
            sa.Column("user_id", sa.Uuid(), nullable=True),
            sa.Column("reference_type", sa.String(length=50), nullable=True),
            sa.Column("reference_id", sa.Uuid(), nullable=True),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "idx_notifications_user_id", "notifications", ["user_id"], unique=False
        )
        op.create_index(
            "idx_notifications_type", "notifications", ["type"], unique=False
        )
        op.create_index(
            "idx_notifications_is_read", "notifications", ["is_read"], unique=False
        )
        op.create_index(
            "idx_notifications_created_at",
            "notifications",
            ["created_at"],
            unique=False,
        )

    # --- search_query_logs ---
    if not has_table("search_query_logs"):
        op.create_table(
            "search_query_logs",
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
            sa.Column("query", sa.String(length=255), nullable=False),
            sa.Column(
                "result_count", sa.Integer(), server_default="0", nullable=False
            ),
            sa.Column(
                "searched_at",
                sa.DateTime(timezone=True),
                server_default=sa.text("now()"),
                nullable=False,
            ),
            sa.Column("customer_id", sa.Uuid(), nullable=True),
            sa.Column("user_id", sa.Uuid(), nullable=True),
            sa.ForeignKeyConstraint(
                ["customer_id"], ["customers.id"], ondelete="SET NULL"
            ),
            sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "idx_search_query_logs_searched_at",
            "search_query_logs",
            ["searched_at"],
            unique=False,
        )
        op.create_index(
            "idx_search_query_logs_query", "search_query_logs", ["query"], unique=False
        )
        op.create_index(
            "idx_search_query_logs_customer_id",
            "search_query_logs",
            ["customer_id"],
            unique=False,
        )


def downgrade() -> None:
    if has_table("search_query_logs"):
        op.drop_index(
            "idx_search_query_logs_customer_id", table_name="search_query_logs"
        )
        op.drop_index("idx_search_query_logs_query", table_name="search_query_logs")
        op.drop_index(
            "idx_search_query_logs_searched_at", table_name="search_query_logs"
        )
        op.drop_table("search_query_logs")

    if has_table("notifications"):
        op.drop_index("idx_notifications_created_at", table_name="notifications")
        op.drop_index("idx_notifications_is_read", table_name="notifications")
        op.drop_index("idx_notifications_type", table_name="notifications")
        op.drop_index("idx_notifications_user_id", table_name="notifications")
        op.drop_table("notifications")

    if has_table("email_templates"):
        op.drop_index("idx_email_templates_key", table_name="email_templates")
        op.drop_table("email_templates")

    if has_column("banners", "priority"):
        op.drop_column("banners", "priority")

    for col in (
        "customer_group",
        "first_order_only",
        "applicable_brand_ids",
        "applicable_category_ids",
        "applicable_product_ids",
        "scope",
        "max_discount",
    ):
        if has_column("coupons", col):
            op.drop_column("coupons", col)

    if has_index("inventory_history", "idx_inventory_history_reference_type"):
        op.drop_index(
            "idx_inventory_history_reference_type", table_name="inventory_history"
        )
    if has_column("inventory_history", "reference_id"):
        op.drop_column("inventory_history", "reference_id")
    if has_column("inventory_history", "reference_type"):
        op.drop_column("inventory_history", "reference_type")
