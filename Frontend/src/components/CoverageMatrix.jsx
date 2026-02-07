export default function CoverageMatrix({ coverage }) {
  const { total_aspects, covered_aspects, missing_aspects } = coverage;
  return (
    <div>
      <h3>Aspect Coverage Matrix</h3>
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            {total_aspects.map((a) => <th key={a}>{a}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            {total_aspects.map((a) => (
              <td key={a} style={{ backgroundColor: covered_aspects.includes(a) ? "lightgreen" : "salmon" }}>
                {covered_aspects.includes(a) ? "✔" : "✖"}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
