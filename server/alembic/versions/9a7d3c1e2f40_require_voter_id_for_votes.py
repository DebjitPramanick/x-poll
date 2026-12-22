"""require voter ids for votes

Revision ID: 9a7d3c1e2f40
Revises: b3c1c458bc0a
Create Date: 2026-12-22

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "9a7d3c1e2f40"
down_revision: Union[str, Sequence[str], None] = "b3c1c458bc0a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Anonymous votes cannot be retained after voter identity becomes required.
    op.execute(sa.text("DELETE FROM votes WHERE voter_id IS NULL"))
    op.drop_constraint("uq_votes_poll_voter_key", "votes", type_="unique")
    op.drop_column("votes", "voter_key")
    op.alter_column("votes", "voter_id", existing_type=sa.String(length=36), nullable=False)
    op.create_unique_constraint("uq_votes_poll_voter_id", "votes", ["poll_id", "voter_id"])
    op.drop_constraint("fk_votes_voter_id_users", "votes", type_="foreignkey")
    op.create_foreign_key(
        "fk_votes_voter_id_users", "votes", "users", ["voter_id"], ["id"], ondelete="CASCADE"
    )


def downgrade() -> None:
    op.drop_constraint("fk_votes_voter_id_users", "votes", type_="foreignkey")
    op.create_foreign_key(
        "fk_votes_voter_id_users", "votes", "users", ["voter_id"], ["id"], ondelete="SET NULL"
    )
    op.drop_constraint("uq_votes_poll_voter_id", "votes", type_="unique")
    op.alter_column("votes", "voter_id", existing_type=sa.String(length=36), nullable=True)
    op.add_column("votes", sa.Column("voter_key", sa.String(length=512), nullable=True))
    op.execute(sa.text("UPDATE votes SET voter_key = 'user:' || voter_id WHERE voter_id IS NOT NULL"))
    op.alter_column("votes", "voter_key", existing_type=sa.String(length=512), nullable=False)
    op.create_unique_constraint("uq_votes_poll_voter_key", "votes", ["poll_id", "voter_key"])
