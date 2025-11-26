import uuid
from datetime import datetime, timezone
from typing import List

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from ..ai.generator import generate_section_content
from ..ai.refinement import refine_content
from . import models, schemas


DEFAULT_WORD_SECTIONS = ["Introduction", "Market Trends", "Analysis", "Conclusion"]
DEFAULT_PPT_SLIDES = [
    {"number": 1, "title": "Overview"},
    {"number": 2, "title": "Market Size"},
]


def _build_outline(document_type: str, outline: list[str] | None) -> list[str]:
    if outline:
        return outline
    if document_type == "docx":
        return DEFAULT_WORD_SECTIONS
    return [slide["title"] for slide in DEFAULT_PPT_SLIDES]


def _initialize_sections(outline: list[str]) -> list[dict]:
    sections = []
    for idx, title in enumerate(outline, start=1):
        sections.append(
            {
                "id": str(uuid.uuid4()),
                "title": title,
                "order": idx,
                "body": "",
                "llm_prompt": "",
                "generated_at": None,
            }
        )
    return sections


async def create_project(db: Session, user_id: int, payload: schemas.ProjectCreate) -> models.Project:
    outline = _build_outline(payload.document_type, payload.outline)
    sections = _initialize_sections(outline)
    project = models.Project(
        user_id=user_id,
        title=payload.title,
        topic=payload.topic,
        document_type=payload.document_type,
        outline=outline,
        content=sections,
        refinement_history=[],
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    await generate_full_document(project, db)
    return project


def list_projects(db: Session, user_id: int) -> List[models.Project]:
    return (
        db.query(models.Project)
        .filter(models.Project.user_id == user_id)
        .order_by(models.Project.created_at.desc())
        .all()
    )


def get_project(db: Session, user_id: int, project_id: int) -> models.Project:
    project = (
        db.query(models.Project)
        .filter(models.Project.user_id == user_id, models.Project.id == project_id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    return project


async def generate_full_document(project: models.Project, db: Session) -> None:
    new_sections = []
    for section in project.content:
        prompt = f"Generate a detailed section for '{section['title']}' about topic '{project.topic}'."
        content = await generate_section_content(project.topic, section["title"])
        new_sections.append(
            {
                **section,
                "body": content,
                "llm_prompt": prompt,
                "generated_at": datetime.now(timezone.utc).isoformat(),
            }
        )
    project.content = new_sections
    project.updated_at = datetime.now(timezone.utc)
    db.add(project)
    db.commit()
    db.refresh(project)


async def refine_section(
    project: models.Project,
    db: Session,
    section_id: str,
    refinement_prompt: str,
    sentiment: str | None = None,
    user_comment: str | None = None,
) -> models.Project:
    updated_sections = []
    target_section = None
    for section in project.content:
        if section["id"] == section_id:
            target_section = section
            break
    if not target_section:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Section not found")
    new_text = await refine_content(target_section["body"], refinement_prompt)
    timestamp = datetime.now(timezone.utc).isoformat()
    for section in project.content:
        if section["id"] == section_id:
            updated_sections.append({**section, "body": new_text, "generated_at": timestamp})
        else:
            updated_sections.append(section)
    project.content = updated_sections
    history_entry = {
        "section_id": section_id,
        "previous_version": target_section["body"],
        "refinement_prompt": refinement_prompt,
        "new_version": new_text,
        "sentiment": sentiment or "neutral",
        "user_comment": user_comment,
        "timestamp": timestamp,
    }
    project.append_refinement(history_entry)
    project.updated_at = datetime.now(timezone.utc)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


