import { Router } from "express";
import { nanoid } from "nanoid";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "..", "data", "paintings.json");

async function readPaintings() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function writePaintings(paintings) {
  await fs.writeFile(DATA_FILE, JSON.stringify(paintings, null, 2));
}

const router = Router();

// GET /api/paintings - list all saved sound paintings (lightweight metadata only)
router.get("/", async (_req, res) => {
  const paintings = await readPaintings();
  const summaries = paintings.map(({ id, title, createdAt, strokeCount, palette }) => ({
    id,
    title,
    createdAt,
    strokeCount,
    palette,
  }));
  res.json(summaries.reverse());
});

// GET /api/paintings/:id - full stroke + sound data for playback
router.get("/:id", async (req, res) => {
  const paintings = await readPaintings();
  const painting = paintings.find((p) => p.id === req.params.id);
  if (!painting) return res.status(404).json({ error: "No painting found with that id." });
  res.json(painting);
});

// POST /api/paintings - save a new sound painting
router.post("/", async (req, res) => {
  const { title, strokes, palette } = req.body;

  if (!Array.isArray(strokes) || strokes.length === 0) {
    return res.status(400).json({ error: "A painting needs at least one stroke." });
  }

  const paintings = await readPaintings();
  const painting = {
    id: nanoid(10),
    title: title?.trim() || "Untitled Chart",
    createdAt: new Date().toISOString(),
    strokeCount: strokes.length,
    palette: palette || [],
    strokes,
  };

  paintings.push(painting);
  await writePaintings(paintings);

  res.status(201).json(painting);
});

// DELETE /api/paintings/:id
router.delete("/:id", async (req, res) => {
  const paintings = await readPaintings();
  const next = paintings.filter((p) => p.id !== req.params.id);
  if (next.length === paintings.length) {
    return res.status(404).json({ error: "No painting found with that id." });
  }
  await writePaintings(next);
  res.status(204).end();
});

export default router;
