"""Update order_status enum

Revision ID: 3d7739a3573b
Revises: aa0a568393ea
Create Date: 2025-12-19 16:03:39.477088

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '3d7739a3573b'
down_revision = 'aa0a568393ea'
branch_labels = None
depends_on = None


def upgrade():
    # Add the new enum value 'review_pending' to order_status
    op.execute("ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'review_pending'")


def downgrade():
    # Note: PostgreSQL doesn't support removing enum values easily
    # If you need to rollback, you'd have to recreate the entire enum type
    # For now, we'll leave this as pass
    pass