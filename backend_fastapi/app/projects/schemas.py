from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class SectionConfig(BaseModel):
    id: str
    title: str
    order: int
    body: str | None = None
    llm_prompt: str | None = None
    generated_at: datetime | None = None
    metadata: dict | None = None


class RefinementEntry(BaseModel):
    section_id: str
    previous_version: str
    refinement_prompt: str
    new_version: str
    sentiment: Literal["like", "dislike", "neutral"] = "neutral"
    user_comment: str | None = None
    timestamp: datetime


class ProjectBase(BaseModel):
    title: str
    topic: str
    document_type: Literal["docx", "pptx"]
    outline: List[str] = Field(default_factory=list)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    outline: Optional[list[str]] = None
    content: Optional[list[SectionConfig]] = None


class ProjectRead(ProjectBase):
    id: int
    content: list[SectionConfig]
    refinement_history: list[RefinementEntry]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


