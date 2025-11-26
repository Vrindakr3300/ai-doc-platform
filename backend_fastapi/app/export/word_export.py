from fastapi import HTTPException, status

from ..utils.docx_utils import project_to_docx


def generate_word_file(project):
    try:
        return project_to_docx(project)
    except Exception as exc:  # pragma: no cover
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to export Word file"
        ) from exc


