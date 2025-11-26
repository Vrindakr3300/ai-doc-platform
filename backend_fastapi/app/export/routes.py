from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..auth.utils import get_current_user
from ..database import get_db
from ..projects import service
from ..projects.models import User
from .ppt_export import generate_ppt_file
from .word_export import generate_word_file

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/{project_id}")
def export_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = service.get_project(db, current_user.id, project_id)
    if project.document_type == "docx":
        buffer = generate_word_file(project)
        filename = f"{project.title}.docx"
        media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    elif project.document_type == "pptx":
        buffer = generate_ppt_file(project)
        filename = f"{project.title}.pptx"
        media_type = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    else:
        raise HTTPException(status_code=400, detail="Unsupported document type")
    return StreamingResponse(
        buffer,
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )

