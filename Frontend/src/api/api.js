export async function fetchAudit(formData) {
  const res = await fetch("http://127.0.0.1:8000/audit", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Audit failed");
  return res.json();
}
