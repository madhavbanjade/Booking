"""Add website content, service presentation fields and contact inquiries."""

import sqlalchemy as sa
from alembic import op

revision = "d5b2874e4a90"
down_revision = "f413dbdcca86"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("services", sa.Column("slug", sa.String(150), nullable=True))
    op.add_column("services", sa.Column("category", sa.String(80), nullable=True))
    op.add_column("services", sa.Column("detail", sa.Text(), nullable=True))
    op.add_column("services", sa.Column("featured", sa.Boolean(), server_default=sa.false(), nullable=False))
    op.add_column("services", sa.Column("featured_order", sa.Integer(), nullable=True))
    op.create_index("ix_services_slug", "services", ["slug"], unique=True)
    op.create_table(
        "website_content",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=False),
        sa.Column("revision", sa.Integer(), nullable=False),
        sa.Column("content", sa.JSON(), nullable=False),
    )
    op.create_table(
        "website_inquiries",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("phone", sa.String(30), nullable=True),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("is_resolved", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("website_inquiries")
    op.drop_table("website_content")
    op.drop_index("ix_services_slug", table_name="services")
    op.drop_column("services", "featured_order")
    op.drop_column("services", "featured")
    op.drop_column("services", "detail")
    op.drop_column("services", "category")
    op.drop_column("services", "slug")
