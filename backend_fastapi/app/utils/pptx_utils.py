from io import BytesIO

from pptx import Presentation


def project_to_pptx(project) -> BytesIO:
    presentation = Presentation()
    title_slide_layout = presentation.slide_layouts[0]
    slide = presentation.slides.add_slide(title_slide_layout)
    slide.shapes.title.text = project.title
    slide.placeholders[1].text = f"Topic: {project.topic}"

    bullet_layout = presentation.slide_layouts[1]
    for section in sorted(project.content, key=lambda s: s["order"]):
        slide = presentation.slides.add_slide(bullet_layout)
        slide.shapes.title.text = section["title"]
        body_shape = slide.shapes.placeholders[1]
        tf = body_shape.text_frame
        tf.text = ""
        for line in (section["body"] or "").split("\n"):
            if not tf.text:
                tf.text = line.strip()
            else:
                tf.add_paragraph().text = line.strip()
    buffer = BytesIO()
    presentation.save(buffer)
    buffer.seek(0)
    return buffer


