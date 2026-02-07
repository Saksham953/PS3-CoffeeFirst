import React from "react";

export default function Integrity({ score }) {
  return (
    <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-2">Retrieval Integrity Score</h3>
      <p className="text-lg">{score ?? 0} / 100</p>
    </div>
  );
}
