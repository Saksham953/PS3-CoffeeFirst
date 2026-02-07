import React from "react";

// Utility to convert similarity (0-1) to a color
function similarityToColor(similarity) {
  // We'll use a red-to-green scale: high similarity = green, low similarity = red
  const red = Math.round(255 * (1 - similarity));
  const green = Math.round(255 * similarity);
  return `rgb(${red}, ${green}, 0)`; // rgb(red, green, 0)
}

export default function Heatmap({ chunks }) {
  if (!chunks || chunks.length === 0)
    return <p className="text-center mt-4">No retrieved chunks yet.</p>;

  return (
    <div className="w-full max-w-3xl mx-auto mt-6 p-4 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold mb-4">Retrieved Chunks</h3>
      <ul className="space-y-2">
        {chunks.map((c) => (
          <li
            key={c.chunk_id}
            className="p-3 border rounded-md text-white"
            style={{
              backgroundColor: similarityToColor(c.similarity),
            }}
          >
            <strong>Similarity:</strong> {c.similarity.toFixed(2)} <br />
            {c.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
