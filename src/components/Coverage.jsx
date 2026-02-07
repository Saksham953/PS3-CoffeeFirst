import React from "react";

export default function Coverage({ coverage, missingEvidence }) {
  return (
    <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-2">Coverage Analysis</h3>
      <p><strong>Supported aspects:</strong> {coverage?.covered_aspects?.join(", ") || "None"}</p>
      <p><strong>Missing aspects:</strong> {coverage?.missing?.join(", ") || "None"}</p>

      {missingEvidence && missingEvidence.length > 0 && (
        <>
          <h4 className="mt-3 font-semibold">Likely Missing Evidence:</h4>
          <ul className="list-disc ml-5">
            {missingEvidence.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
