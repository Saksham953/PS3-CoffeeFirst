import React from "react";

export default function Improvements({ suggestions }) {
  if (!suggestions || suggestions.length === 0)
    return <p className="text-center mt-4">No improvement suggestions yet.</p>;

  return (
    <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-2">Improvement Suggestions</h3>
      <ul className="list-disc ml-5">
        {suggestions.map((s, idx) => (
          <li key={idx}>{s}</li>
        ))}
      </ul>
    </div>
  );
}
