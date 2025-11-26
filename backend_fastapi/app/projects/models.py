from datetime import datetime
from typing import Any

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship

from ..database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    projects = relationship("Project", back_populates="owner")


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    document_type = Column(String(10), nullable=False)
    title = Column(String(255), nullable=False)
    topic = Column(String(255), nullable=False)
    outline = Column(JSONB, nullable=False, default=list)
    content = Column(JSONB, nullable=False, default=list)
    refinement_history = Column(JSONB, nullable=False, default=list)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    owner = relationship("User", back_populates="projects")

    def append_section(self, section: dict[str, Any]) -> None:
        content = list(self.content or [])
        content.append(section)
        self.content = content

    def append_refinement(self, history_entry: dict[str, Any]) -> None:
        history = list(self.refinement_history or [])
        history.append(history_entry)
        self.refinement_history = history


