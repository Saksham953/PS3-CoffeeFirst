Retrieval Integrity Auditor for RAG Systems

**An explainable auditing framework to evaluate retrieval quality in Retrieval-Augmented Generation (RAG) pipelines — before hallucinations happen.**

**RAG · FastAPI · React · Semantic Search · Explainability**

---

## Problem Statement (Why This Matters)

Retrieval-Augmented Generation (RAG) systems **retrieve documents first, then generate answers using LLMs**.

Most systems only evaluate the **final generated answer**, but **never inspect the retrieval step itself**.

This creates hidden failures such as:

* Irrelevant documents being retrieved
* Critical evidence missing
* Over-reliance on top-1 similarity
* Hallucinations caused by weak retrieval

> **If retrieval is wrong, generation cannot be trusted.**

---

## Solution Overview

The **Retrieval Integrity Auditor** introduces **pre-generation transparency** into RAG pipelines.

Instead of blindly trusting embeddings, this system:

* Audits *what* was retrieved
* Explains *why* it was retrieved
* Visualizes *how confident* the retriever actually is

This enables developers, researchers, and enterprises to **detect retrieval failures before an LLM responds**.

---

## Key Features

### Semantic Retrieval Auditing

Inspect **top-K retrieved chunks** for any query *before generation*

### Chunk-Level Explainability

View:

* Chunk ID
* Raw chunk text
* Similarity score

### Similarity Heatmap Visualization

Visual detection of:

* Over-confidence
* Weak retrieval
* Flat similarity distributions

### Real Document Auditing (PDF Support)

Audit real knowledge bases (GDPR sample included)

### FastAPI Backend

Modular, scalable, production-ready API

### Modern React Dashboard

Clean UI optimized for **debugging + demos**

---

## Tech Stack

### Backend

* **FastAPI** – REST API
* **SentenceTransformers** – Semantic embeddings
* **PyTorch** – Similarity computation
* **PyPDF2** – PDF ingestion
* **Pydantic** – Data validation

### Frontend

* **React** – UI framework
* **Vite** – Fast build tooling
* **Axios** – API communication
* **Heatmap Visualization** – Retrieval confidence analysis

---

## Project Structure

```
rag_audit_project/
├─ backend/
│  ├─ app/
│  │  ├─ main.py               # FastAPI app
│  │  ├─ models.py             # Pydantic schemas
│  │  ├─ retrieval_auditor.py  # Core audit logic
│  │  └─ retriever.py          # Embeddings & similarity
│  ├─ sample_data/
│  │  └─ gdpr_sample.pdf
│  └─ requirements.txt
│
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ AuditForm.jsx
│  │  │  └─ Heatmap.jsx
│  │  ├─ pages/
│  │  │  └─ Dashboard.jsx
│  │  ├─ api/
│  │  │  └─ auditApi.js
│  │  ├─ App.jsx
│  │  └─ main.jsx
│  └─ vite.config.js
│
└─ README.md
```

---

## Installation & Setup

### Prerequisites

* Python **3.9+**
* Node.js **16+**
* npm or yarn

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/rag-retrieval-auditor.git
cd rag-retrieval-auditor
```

---

### 2️⃣ Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Start backend:

```bash
uvicorn app.main:app --reload
```

📍 Backend URL

```
http://127.0.0.1:8000
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

📍 Frontend URL

```
http://localhost:5173
```

---

## 🔌 API Reference

### `POST /audit`

Audit retrieval quality for a query.

#### Request

```json
{
  "query": "What is GDPR data processing?",
  "top_k": 5
}
```

#### Response

```json
{
  "query": "What is GDPR data processing?",
  "results": [
    {
      "chunk_id": 7,
      "text": "Personal data must be processed lawfully...",
      "similarity": 0.92
    }
  ]
}
```

---

## Demo Example

### Query

```
"The Subtle Art of Not Giving a F*ck"
```

### Observed Result

* GDPR-related chunks retrieved
* Low similarity scores
* Flat confidence distribution

### Insight

🚨 **Retrieval failure clearly detected before generation**

➡️ Prevents hallucinated or misleading LLM responses.


## Team

**Coffee First**
Problem Statement- 3

---

## ⭐ Final Note

> **Fluent answers don’t guarantee correct retrieval.**

This project brings **transparency, accountability, and explainability** to the most critical — and most ignored — step in modern RAG systems.
