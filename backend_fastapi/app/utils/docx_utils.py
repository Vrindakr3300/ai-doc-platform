from io import BytesIO

from docx import Document


def project_to_docx(project) -> BytesIO:
    document = Document()
    document.add_heading(project.title, level=1)
    document.add_paragraph(f"Topic: {project.topic}")
    for section in sorted(project.content, key=lambda s: s["order"]):
        document.add_heading(section["title"], level=2)
        document.add_paragraph(section["body"] or "")
    buffer = BytesIO()
    document.save(buffer)
    buffer.seek(0)
    return buffer


