from pydantic import BaseModel, Field
from ..polls.schemas import PollCreate


class SeedPollsCreate(BaseModel):
    user_id: str
    seed_polls: list[PollCreate] = Field(default_factory=list)
