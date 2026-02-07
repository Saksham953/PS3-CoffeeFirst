import React, { useState } from "react";
import AuditForm from "../components/AuditPage";
import Heatmap from "../components/Heatmap";

export default function Dashboard() {
  const [result, setResult] = useState([]);

  return (
    <div style={{ padding: "20px" }}>
      <h1>RAG Audit Dashboard</h1>
      <AuditForm setResult={setResult} />
      <Heatmap result={result} />
    </div>
  );
}
