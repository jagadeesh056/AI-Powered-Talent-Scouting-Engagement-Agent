from io import BytesIO
from pypdf import PdfReader
from docx import Document


def extract_text_from_file(file_name: str, file_bytes: bytes) -> str:
    file_name = file_name.lower()

    if file_name.endswith(".txt"):
        return extract_text_from_txt(file_bytes)

    if file_name.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)

    if file_name.endswith(".docx"):
        return extract_text_from_docx(file_bytes)

    raise ValueError("Unsupported file type")


def extract_text_from_txt(file_bytes: bytes) -> str:
    try:
        return file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return file_bytes.decode("latin-1")


def extract_text_from_pdf(file_bytes: bytes) -> str:
    pdf_file = BytesIO(file_bytes)
    reader = PdfReader(pdf_file)

    text = ""

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text += page_text + "\n"

    return text.strip()


def extract_text_from_docx(file_bytes: bytes) -> str:
    docx_file = BytesIO(file_bytes)
    document = Document(docx_file)

    paragraphs = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            paragraphs.append(paragraph.text.strip())

    return "\n".join(paragraphs)