from fastapi import HTTPException, status

from ..utils.pptx_utils import project_to_pptx


def generate_ppt_file(project):
    try:
        return project_to_pptx(project)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to export PPT file"
        ) from exc


