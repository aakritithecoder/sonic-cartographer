const BASE = "/api/paintings";

export async function listPaintings() {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Could not load the atlas.");
  return res.json();
}

export async function getPainting(id) {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("That chart no longer exists.");
  return res.json();
}

export async function savePainting({ title, strokes, palette }) {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, strokes, palette }),
  });
  if (!res.ok) throw new Error("Could not save this chart.");
  return res.json();
}

export async function deletePainting(id) {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) throw new Error("Could not remove this chart.");
}
