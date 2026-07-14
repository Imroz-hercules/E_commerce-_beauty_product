"""Phase 14 — Razorpay payments, refunds, webhook idempotency.

Revision ID: 0006_phase14_payments
Revises: 0005_phase13_ops
Create Date: 2026-07-13

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0006_phase14_payments"
down_revision: str | None = "0005_phase13_ops"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Convert native PG enum payments.status → VARCHAR(32), then migrate paid→captured
    op.execute(
        "ALTER TABLE payments ALTER COLUMN status TYPE VARCHAR(32) USING status::text"
    )
    op.execute("UPDATE payments SET status = 'captured' WHERE status = 'paid'")
    op.execute(
        "UPDATE orders SET payment_status = 'captured' WHERE payment_status = 'paid'"
    )
    # Drop unused native enum if nothing references it
    op.execute("DROP TYPE IF EXISTS payment_status")

    op.alter_column(
        "payments",
        "currency",
        existing_type=sa.String(length=3),
        server_default="INR",
        existing_nullable=False,
    )

    op.add_column(
        "payments",
        sa.Column("provider_signature", sa.String(length=255), nullable=True),
    )
    op.add_column("payments", sa.Column("gateway_response", sa.Text(), nullable=True))
    op.add_column(
        "payments",
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "payments",
        sa.Column("idempotency_key", sa.String(length=100), nullable=True),
    )
    op.add_column(
        "payments",
        sa.Column("refund_id", sa.String(length=150), nullable=True),
    )
    op.add_column("payments", sa.Column("notes", sa.Text(), nullable=True))

    op.create_index(
        "idx_payments_provider_order_id",
        "payments",
        ["provider_order_id"],
        unique=False,
    )
    op.create_unique_constraint(
        "uq_payments_idempotency_key", "payments", ["idempotency_key"]
    )

    op.create_table(
        "webhook_events",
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
        sa.Column("provider", sa.String(length=50), nullable=False),
        sa.Column("event_id", sa.String(length=150), nullable=False),
        sa.Column("event_type", sa.String(length=100), nullable=False),
        sa.Column("payload", sa.Text(), nullable=False),
        sa.Column(
            "processed",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("event_id", name="uq_webhook_events_event_id"),
    )
    op.create_index(
        "idx_webhook_events_provider", "webhook_events", ["provider"], unique=False
    )
    op.create_index(
        "idx_webhook_events_event_type", "webhook_events", ["event_type"], unique=False
    )
    op.create_index(
        "idx_webhook_events_processed", "webhook_events", ["processed"], unique=False
    )

    op.create_table(
        "refunds",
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
        sa.Column("payment_id", sa.Uuid(), nullable=False),
        sa.Column("order_id", sa.Uuid(), nullable=False),
        sa.Column("provider_refund_id", sa.String(length=150), nullable=True),
        sa.Column("amount", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("reason", sa.String(length=500), nullable=True),
        sa.Column("gateway_response", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["order_id"], ["orders.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["payment_id"], ["payments.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("provider_refund_id", name="uq_refunds_provider_refund_id"),
    )
    op.create_index("idx_refunds_payment_id", "refunds", ["payment_id"], unique=False)
    op.create_index("idx_refunds_order_id", "refunds", ["order_id"], unique=False)
    op.create_index("idx_refunds_status", "refunds", ["status"], unique=False)


def downgrade() -> None:
    op.drop_index("idx_refunds_status", table_name="refunds")
    op.drop_index("idx_refunds_order_id", table_name="refunds")
    op.drop_index("idx_refunds_payment_id", table_name="refunds")
    op.drop_table("refunds")

    op.drop_index("idx_webhook_events_processed", table_name="webhook_events")
    op.drop_index("idx_webhook_events_event_type", table_name="webhook_events")
    op.drop_index("idx_webhook_events_provider", table_name="webhook_events")
    op.drop_table("webhook_events")

    op.drop_constraint("uq_payments_idempotency_key", "payments", type_="unique")
    op.drop_index("idx_payments_provider_order_id", table_name="payments")
    op.drop_column("payments", "notes")
    op.drop_column("payments", "refund_id")
    op.drop_column("payments", "idempotency_key")
    op.drop_column("payments", "paid_at")
    op.drop_column("payments", "gateway_response")
    op.drop_column("payments", "provider_signature")

    op.alter_column(
        "payments",
        "currency",
        existing_type=sa.String(length=3),
        server_default="USD",
        existing_nullable=False,
    )
    op.execute(
        "UPDATE orders SET payment_status = 'paid' WHERE payment_status = 'captured'"
    )
    op.execute("UPDATE payments SET status = 'paid' WHERE status = 'captured'")
    # Recreate legacy native enum (best-effort downgrade)
    op.execute(
        """
        DO $$ BEGIN
            CREATE TYPE payment_status AS ENUM (
                'pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded'
            );
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;
        """
    )
    op.execute(
        """
        ALTER TABLE payments
        ALTER COLUMN status TYPE payment_status
        USING status::payment_status
        """
    )
