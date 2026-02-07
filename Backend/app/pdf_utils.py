from typing import List
from PyPDF2 import PdfReader

def extract_text_from_pdf(file_bytes: bytes) -> List[str]:
    """
    Extract text from PDF and return list of paragraphs/chunks.
    """
    from io import BytesIO
    pdf = PdfReader(BytesIO(file_bytes))
    chunks = []
    for page_num, page in enumerate(pdf.pages):
        text = page.extract_text()
        if text:
            # simple split by paragraph
            for para in text.split("\n\n"):
                para = para.strip()
                if para:
                    chunks.append(para)
    return chunks
