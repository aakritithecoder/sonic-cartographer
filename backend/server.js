import express from "express";
import cors from "cors";
import paintingsRouter from "./routes/paintings.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "charted", time: new Date().toISOString() });
});

app.use("/api/paintings", paintingsRouter);

app.listen(PORT, () => {
  console.log(`Sonic Cartographer API listening on http://localhost:${PORT}`);
});
