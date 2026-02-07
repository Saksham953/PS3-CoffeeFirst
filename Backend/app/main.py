from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from app.rag_audit import RAGAuditor
import io
import PyPDF2
import traceback

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Extract text from PDF
def extract_text_from_pdf(file_bytes: bytes):
    pdf_stream = io.BytesIO(file_bytes)
    reader = PyPDF2.PdfReader(pdf_stream)
    pages = []
    for i, page in enumerate(reader.pages):
        page_text = page.extract_text()
        if page_text:
            pages.append({"text": page_text.strip(), "page": i + 1})
    return pages

# Endpoint for audit
@app.post("/audit")
async def audit(
    files: list[UploadFile],
    query: str = Form(...),
    aspects: str = Form(""), 
    top_k: int = Form(10)
):
    try:
        # Process aspects: Use user provided or auto-generate logical phrases
        if not aspects or not aspects.strip():
            # Heuristic for aspects
            stopwords = {"how", "does", "what", "why", "the", "a", "an", "is", "are", "can", "handle", "system", "rag", "with", "for", "in", "on", "to", "of", "and", "or", "but", "from", "not", "which", "about", "provide"}
            words = [w.strip("?,.") for w in query.lower().split() if w.strip("?,.") not in stopwords and len(w.strip("?,.")) > 2]
            
            aspects_list = []
            for i in range(len(words)):
                if i < len(words) - 1:
                    aspects_list.append(f"{words[i].capitalize()} {words[i+1].capitalize()}")
                elif len(aspects_list) < 3:
                     aspects_list.append(words[i].capitalize())
            
            aspects_list = aspects_list[:5] or ["General Relevance"]
        else:
            aspects_list = [a.strip() for a in aspects.split(",") if a.strip()]

        # Extract document text
        documents = []
        for f in files:
            content = await f.read()
            if f.filename.endswith(".pdf"):
                pages = extract_text_from_pdf(content)
            else:
                pages = [{"text": content.decode("utf-8"), "page": 1}]
            documents.append({"filename": f.filename, "pages": pages})

        if not documents:
            return {"error": "No valid documents provided."}

        # Initialize and Run Audit
        print(f"Began Audit for query: {query}")
        auditor = RAGAuditor(documents)
        audit_result = auditor.audit(query=query, query_aspects=aspects_list, top_k=top_k)
        return audit_result

    except Exception as e:
        print("CRITICAL ERROR DURING AUDIT:")
        traceback.print_exc()
        return {"error": str(e), "traceback": traceback.format_exc()}
