from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..auth.utils import get_current_user
from . import schemas, service
from .models import Project, User

router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("/create", response_model=schemas.ProjectRead, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = await service.create_project(db, current_user.id, payload)
    return project


@router.get("/all", response_model=list[schemas.ProjectRead])
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return service.list_projects(db, current_user.id)


@router.get("/{project_id}", response_model=schemas.ProjectRead)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return service.get_project(db, current_user.id, project_id)


@router.post("/{project_id}/refine", response_model=schemas.ProjectRead)
async def refine_project_section(
    project_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project: Project = service.get_project(db, current_user.id, project_id)
    section_id = payload.get("section_id")
    refinement_prompt = payload.get("refinement_prompt")
    if not section_id or not refinement_prompt:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="section_id and refinement_prompt are required")
    sentiment = payload.get("sentiment")
    user_comment = payload.get("user_comment")
    updated_project = await service.refine_section(
        project,
        db,
        section_id=section_id,
        refinement_prompt=refinement_prompt,
        sentiment=sentiment,
        user_comment=user_comment,
    )
    return updated_project

