"""Phase 15 - Smart Billing: POS, Quick Payment, Returns.

Revision ID: 0007_smart_billing
Revises: 0006_phase14_payments
Create Date: 2026-07-27

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

from app.db.migration_helpers import has_column, has_index, has_table

revision: str = "0007_smart_billing"
down_revision: str | None = "0006_phase14_payments"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Products: add hsn_code and barcode
    if not has_column("products", "hsn_code"):
        op.add_column(
            "products",
            sa.Column("hsn_code", sa.String(length=20), nullable=True),
        )
    if not has_column("products", "barcode"):
        op.add_column(
            "products",
            sa.Column("barcode", sa.String(length=100), nullable=True),
        )
    if not has_index("products", "idx_products_barcode"):
        op.create_index(
            "idx_products_barcode",
            "products",
            ["barcode"],
            unique=False,
        )

    # Orders: add order_type, sales_channel, cashier_id, description
    if not has_column("orders", "order_type"):
        op.add_column(
            "orders",
            sa.Column(
                "order_type",
                sa.String(length=32),
                nullable=False,
                server_default="product",
            ),
        )
    if not has_column("orders", "sales_channel"):
        op.add_column(
            "orders",
            sa.Column(
                "sales_channel",
                sa.String(length=32),
                nullable=False,
                server_default="online",
            ),
        )
    if not has_column("orders", "cashier_id"):
        op.add_column(
            "orders",
            sa.Column("cashier_id", sa.Uuid(), nullable=True),
        )
        if has_table("users"):
            op.create_foreign_key(
                "fk_orders_cashier_id_users",
                "orders",
                "users",
                ["cashier_id"],
                ["id"],
                ondelete="SET NULL",
            )
    if not has_column("orders", "description"):
        op.add_column(
            "orders",
            sa.Column("description", sa.Text(), nullable=True),
        )

    # Backfill existing orders
    if has_table("orders"):
        op.execute(
            """
            UPDATE orders
            SET order_type = 'product', sales_channel = 'online'
            WHERE order_type IS NULL OR sales_channel IS NULL
            """
        )

    # Order indexes
    if not has_index("orders", "idx_orders_sales_channel"):
        op.create_index(
            "idx_orders_sales_channel",
            "orders",
            ["sales_channel"],
            unique=False,
        )
    if not has_index("orders", "idx_orders_order_type"):
        op.create_index(
            "idx_orders_order_type",
            "orders",
            ["order_type"],
            unique=False,
        )

    # OrderItems: add gst_percent, hsn_code, tax_amount
    if not has_column("order_items", "gst_percent"):
        op.add_column(
            "order_items",
            sa.Column(
                "gst_percent",
                sa.Numeric(precision=5, scale=2),
                nullable=False,
                server_default="0",
            ),
        )
    if not has_column("order_items", "hsn_code"):
        op.add_column(
            "order_items",
            sa.Column("hsn_code", sa.String(length=20), nullable=True),
        )
    if not has_column("order_items", "tax_amount"):
        op.add_column(
            "order_items",
            sa.Column(
                "tax_amount",
                sa.Numeric(precision=12, scale=2),
                nullable=False,
                server_default="0",
            ),
        )

    # Payments: add payment_mode, qr_reference, upi_transaction_id
    if not has_column("payments", "payment_mode"):
        op.add_column(
            "payments",
            sa.Column("payment_mode", sa.String(length=32), nullable=True),
        )
    if not has_column("payments", "qr_reference"):
        op.add_column(
            "payments",
            sa.Column("qr_reference", sa.String(length=150), nullable=True),
        )
    if not has_column("payments", "upi_transaction_id"):
        op.add_column(
            "payments",
            sa.Column("upi_transaction_id", sa.String(length=150), nullable=True),
        )

    # Create sales_returns table
    if not has_table("sales_returns"):
        op.create_table(
            "sales_returns",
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
                server_default=sa.text("true"),
                nullable=False,
            ),
            sa.Column(
                "is_deleted",
                sa.Boolean(),
                server_default=sa.text("false"),
                nullable=False,
            ),
            sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_by", sa.Uuid(), nullable=True),
            sa.Column("updated_by", sa.Uuid(), nullable=True),
            sa.Column(
                "version",
                sa.Integer(),
                server_default=sa.text("1"),
                nullable=False,
            ),
            sa.Column("order_id", sa.Uuid(), nullable=False),
            sa.Column("amount", sa.Numeric(precision=12, scale=2), nullable=False),
            sa.Column("reason", sa.Text(), nullable=True),
            sa.Column(
                "status",
                sa.String(length=32),
                nullable=False,
                server_default="pending",
            ),
            sa.Column("refund_id", sa.Uuid(), nullable=True),
            sa.Column("refund_method", sa.String(length=32), nullable=True),
            sa.ForeignKeyConstraint(
                ["order_id"], ["orders.id"], ondelete="CASCADE"
            ),
            sa.ForeignKeyConstraint(
                ["refund_id"], ["refunds.id"], ondelete="SET NULL"
            ),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "idx_sales_returns_order_id",
            "sales_returns",
            ["order_id"],
            unique=False,
        )
        op.create_index(
            "idx_sales_returns_status",
            "sales_returns",
            ["status"],
            unique=False,
        )
        op.create_index(
            "idx_sales_returns_created_at",
            "sales_returns",
            ["created_at"],
            unique=False,
        )

    # Create sales_return_items table
    if not has_table("sales_return_items"):
        op.create_table(
            "sales_return_items",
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
                server_default=sa.text("true"),
                nullable=False,
            ),
            sa.Column(
                "is_deleted",
                sa.Boolean(),
                server_default=sa.text("false"),
                nullable=False,
            ),
            sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
            sa.Column("created_by", sa.Uuid(), nullable=True),
            sa.Column("updated_by", sa.Uuid(), nullable=True),
            sa.Column(
                "version",
                sa.Integer(),
                server_default=sa.text("1"),
                nullable=False,
            ),
            sa.Column("sales_return_id", sa.Uuid(), nullable=False),
            sa.Column("order_item_id", sa.Uuid(), nullable=False),
            sa.Column("quantity", sa.Numeric(precision=10, scale=0), nullable=False),
            sa.Column("line_total", sa.Numeric(precision=12, scale=2), nullable=False),
            sa.Column(
                "tax_reversed",
                sa.Numeric(precision=12, scale=2),
                nullable=False,
                server_default="0",
            ),
            sa.ForeignKeyConstraint(
                ["sales_return_id"], ["sales_returns.id"], ondelete="CASCADE"
            ),
            sa.ForeignKeyConstraint(
                ["order_item_id"], ["order_items.id"], ondelete="CASCADE"
            ),
            sa.PrimaryKeyConstraint("id"),
        )
        op.create_index(
            "idx_sales_return_items_sales_return_id",
            "sales_return_items",
            ["sales_return_id"],
            unique=False,
        )
        op.create_index(
            "idx_sales_return_items_order_item_id",
            "sales_return_items",
            ["order_item_id"],
            unique=False,
        )


def downgrade() -> None:
    # Drop sales_return_items
    if has_table("sales_return_items"):
        op.drop_index(
            "idx_sales_return_items_order_item_id",
            table_name="sales_return_items",
        )
        op.drop_index(
            "idx_sales_return_items_sales_return_id",
            table_name="sales_return_items",
        )
        op.drop_table("sales_return_items")

    # Drop sales_returns
    if has_table("sales_returns"):
        op.drop_index(
            "idx_sales_returns_created_at",
            table_name="sales_returns",
        )
        op.drop_index(
            "idx_sales_returns_status",
            table_name="sales_returns",
        )
        op.drop_index(
            "idx_sales_returns_order_id",
            table_name="sales_returns",
        )
        op.drop_table("sales_returns")

    # Drop payments columns
    for col in ["upi_transaction_id", "qr_reference", "payment_mode"]:
        if has_column("payments", col):
            op.drop_column("payments", col)

    # Drop order_items columns
    for col in ["tax_amount", "hsn_code", "gst_percent"]:
        if has_column("order_items", col):
            op.drop_column("order_items", col)

    # Drop orders indexes
    if has_index("orders", "idx_orders_order_type"):
        op.drop_index("idx_orders_order_type", table_name="orders")
    if has_index("orders", "idx_orders_sales_channel"):
        op.drop_index("idx_orders_sales_channel", table_name="orders")

    # Drop orders columns
    for col in ["description", "cashier_id", "sales_channel", "order_type"]:
        if has_column("orders", col):
            if col == "cashier_id":
                try:
                    op.drop_constraint(
                        "fk_orders_cashier_id_users", "orders", type_="foreignkey"
                    )
                except Exception:
                    pass
            op.drop_column("orders", col)

    # Drop products columns
    if has_index("products", "idx_products_barcode"):
        op.drop_index("idx_products_barcode", table_name="products")
    for col in ["barcode", "hsn_code"]:
        if has_column("products", col):
            op.drop_column("products", col)
