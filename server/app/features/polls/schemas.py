from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, StrictInt, StrictStr, model_validator

from ...features.users.schemas import UserResponse

from .enums import (
    PollChoiceEnum,
    PollPublicationStatusEnum,
    PollVisibilityEnum,
)


class PollSettingsBase(BaseModel):
    allow_multiple_selections: bool
    max_selections: int | None = Field(default=None, ge=1)
    allow_vote_change: bool
    show_results_before_end: bool
    show_voter_identity: bool
    require_authentication: bool


class PollOptionBase(BaseModel):
    text: StrictStr = Field(min_length=1, max_length=500)
    position: int = Field(ge=0)


class PollOptionCreate(PollOptionBase):
    pass


class PollOptionResponse(PollOptionBase):
    id: StrictStr
    poll_id: StrictStr
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PollVoteSelectionBase(BaseModel):
    vote_id: StrictStr
    option_id: StrictStr


class PollVoteSelectionCreate(PollVoteSelectionBase):
    pass


class PollVoteSelectionResponse(PollVoteSelectionBase):
    id: StrictStr
    option: PollOptionResponse
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PollVoteBase(BaseModel):
    poll_id: StrictStr
    voter_id: StrictStr


class PollVoteCreate(PollVoteBase):
    pass


class PollVoteSubmission(BaseModel):
    poll_id: StrictStr
    option_ids: list[StrictStr] = Field(min_length=1)


class PollVoteResponse(PollVoteBase):
    id: StrictStr
    created_at: datetime
    updated_at: datetime
    selections: list[PollVoteSelectionResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class LeadingOptionResponse(BaseModel):
    option_id: str
    text: str
    votes: int


class PollOptionStatsResponse(BaseModel):
    id: str
    text: str
    position: int
    votes: int
    percentage: float


class PollVotesStatsResponse(BaseModel):
    poll_id: StrictStr
    poll_type: PollChoiceEnum
    total_votes: StrictInt
    total_selections: StrictInt
    leading_options: list[LeadingOptionResponse] = Field(default_factory=list)
    options: list[PollOptionStatsResponse] = Field(default_factory=list)
    user_vote: PollVoteResponse | None = None


class UserPollsStatsResponse(BaseModel):
    total: int
    total_active: int
    total_upcoming: int
    total_ended: int


class PollInputBase(BaseModel):
    title: StrictStr = Field(min_length=5, max_length=150)
    description: StrictStr | None = Field(default=None, max_length=500)
    type: PollChoiceEnum
    visibility: PollVisibilityEnum
    publication_status: PollPublicationStatusEnum
    start_date: datetime
    end_date: datetime
    settings: PollSettingsBase


class PollBase(PollInputBase):
    owner_id: StrictStr


class PollResponse(PollBase):
    id: StrictStr
    owner: UserResponse
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PollWithOptionStatsResponse(PollResponse):
    options: list[PollOptionStatsResponse] = Field(default_factory=list)
    total_votes: StrictInt
    user_vote: PollVoteResponse | None = None

    model_config = ConfigDict(from_attributes=True)


class PollWithOptionsResponse(PollResponse):
    options: list[PollOptionResponse]


class PollCreate(PollInputBase):
    options: list[PollOptionCreate] = Field(min_length=2, max_length=10)

    @model_validator(mode="after")
    def validate_poll_configuration(self):
        if self.end_date <= self.start_date:
            raise ValueError("End date must be after the start date.")

        normalized_options = [option.text.strip().casefold() for option in self.options]
        if len(set(normalized_options)) != len(normalized_options):
            raise ValueError("Poll options must be unique.")

        positions = [option.position for option in self.options]
        if len(set(positions)) != len(positions):
            raise ValueError("Poll option positions must be unique.")

        if self.type == PollChoiceEnum.SINGLE_CHOICE:
            if self.settings.allow_multiple_selections:
                raise ValueError(
                    "Single-choice polls cannot allow multiple selections."
                )
        elif self.settings.max_selections is None or self.settings.max_selections > len(
            self.options
        ):
            raise ValueError(
                "Maximum selections must be between 1 and the number of options."
            )

        return self


class PollUpdate(BaseModel):
    title: StrictStr | None = Field(default=None, min_length=5, max_length=150)
    description: StrictStr | None = Field(default=None, max_length=500)
    type: PollChoiceEnum | None = None
    visibility: PollVisibilityEnum | None = None
    publication_status: PollPublicationStatusEnum | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    settings: PollSettingsBase | None = None
    options: list[PollOptionCreate] | None = Field(
        default=None, min_length=2, max_length=10
    )

    @model_validator(mode="after")
    def validate_poll_update(self):
        if not self.model_fields_set:
            raise ValueError("At least one poll field must be provided.")

        if (
            self.start_date is not None
            and self.end_date is not None
            and self.end_date <= self.start_date
        ):
            raise ValueError("End date must be after the start date.")

        if self.options is not None:
            normalized_options = [
                option.text.strip().casefold() for option in self.options
            ]
            if len(set(normalized_options)) != len(normalized_options):
                raise ValueError("Poll options must be unique.")

            positions = [option.position for option in self.options]
            if len(set(positions)) != len(positions):
                raise ValueError("Poll option positions must be unique.")

        if (
            self.type == PollChoiceEnum.SINGLE_CHOICE
            and self.settings is not None
            and self.settings.allow_multiple_selections
        ):
            raise ValueError("Single-choice polls cannot allow multiple selections.")

        if self.type == PollChoiceEnum.MULTIPLE_CHOICE and self.settings is not None:
            max_selections = self.settings.max_selections
            if max_selections is None:
                raise ValueError(
                    "Multiple-choice polls must set a maximum number of selections."
                )
            if self.options is not None and max_selections > len(self.options):
                raise ValueError(
                    "Maximum selections cannot exceed the number of poll options."
                )

        return self
