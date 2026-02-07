export default function Results({ chunks }) {
  return (
    <div>
      <h3>Retrieved Chunks</h3>
      {chunks.map((c) => (
        <div key={c.chunk_id} style={{ border: "1px solid gray", margin: "5px", padding: "5px" }}>
          <p><b>Filename:</b> {c.filename}</p>
          <p>{c.text}</p>
          <p><b>Covered Aspects:</b> {c.covered_aspects.join(", ")}</p>
          <p><b>Missing Aspects:</b> {c.missing_aspects.join(", ")}</p>
          <p><b>Score:</b> {c.score.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
