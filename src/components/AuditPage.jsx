import React, { useState } from "react";
import { fetchAudit } from "../api"; // Make sure ../api points to src/api/index.js
import Results from "./Results";
import CoverageMatrix from "./CoverageMatrix";

export default function AuditPage() {
  const [query, setQuery] = useState("");
  const [aspects, setAspects] = useState("");
  const [files, setFiles] = useState([]);
  const [auditData, setAuditData] = useState(null);

  const handleFileChange = (e) => setFiles([...e.target.files]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    formData.append("query", query);
    formData.append("aspects", aspects);
    formData.append("top_k", 5);

    const data = await fetchAudit(formData);
    setAuditData(data);
  };

  return (
    <div>
      <h1>RAG Retrieval Auditor</h1>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Query" value={query} onChange={(e) => setQuery(e.target.value)} />
        <input type="text" placeholder="Aspects (comma-separated)" value={aspects} onChange={(e) => setAspects(e.target.value)} />
        <input type="file" multiple onChange={handleFileChange} />
        <button type="submit">Run Audit</button>
      </form>

      {auditData && (
        <>
          <h2>Retrieval Integrity Score: {auditData.integrity_score}</h2>
          <CoverageMatrix coverage={auditData.coverage} />
          <Results chunks={auditData.retrieved_chunks} />
        </>
      )}
    </div>
  );
}
