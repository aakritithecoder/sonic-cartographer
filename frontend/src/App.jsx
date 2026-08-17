import { useCallback, useEffect, useState } from "react";
import Canvas from "./components/Canvas.jsx";
import Toolbar from "./components/Toolbar.jsx";
import Gallery from "./components/Gallery.jsx";
import CompassControl from "./components/CompassControl.jsx";
import { DEFAULT_INK_ID } from "./inkWells.js";
import { deletePainting, getPainting, listPaintings, savePainting } from "./api.js";

export default function App() {
  const [activeInkId, setActiveInkId] = useState(DEFAULT_INK_ID);
  const [strokes, setStrokes] = useState([]);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState("");

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [paintings, setPaintings] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [galleryError, setGalleryError] = useState("");

  const [playbackQueue, setPlaybackQueue] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [clearKey, setClearKey] = useState(0);

  const handleStrokeComplete = useCallback((stroke) => {
    setStrokes((prev) => [...prev, stroke]);
  }, []);

  const handleClear = () => {
    setStrokes([]);
    setTitle("");
    setSaveNote("");
    setClearKey((k) => k + 1); // remounts Canvas so the ink layer resets too
  };

  const handleSave = async () => {
    if (strokes.length === 0) return;
    setSaving(true);
    setSaveNote("");
    try {
      const palette = [...new Set(strokes.map((s) => s.inkId))];
      await savePainting({ title, strokes, palette });
      setSaveNote("Saved to the atlas.");
    } catch (err) {
      setSaveNote(err.message || "Something went wrong saving this chart.");
    } finally {
      setSaving(false);
    }
  };

  const refreshGallery = useCallback(async () => {
    setGalleryLoading(true);
    setGalleryError("");
    try {
      const data = await listPaintings();
      setPaintings(data);
    } catch (err) {
      setGalleryError(err.message || "Could not reach the archive.");
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (galleryOpen) refreshGallery();
  }, [galleryOpen, refreshGallery]);

  const handleLoadPainting = async (id) => {
    try {
      const painting = await getPainting(id);
      setStrokes(painting.strokes);
      setTitle(painting.title);
      setClearKey((k) => k + 1);
      setGalleryOpen(false);
      // Give the fresh Canvas a tick to mount before we hand it strokes to draw.
      setTimeout(() => setPlaybackQueue(painting.strokes), 60);
      setIsPlaying(true);
    } catch (err) {
      setGalleryError(err.message || "Could not open that chart.");
    }
  };

  const handleDeletePainting = async (id) => {
    try {
      await deletePainting(id);
      setPaintings((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setGalleryError(err.message || "Could not delete that chart.");
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setPlaybackQueue(null);
      setIsPlaying(false);
      return;
    }
    if (strokes.length === 0) return;
    setIsPlaying(true);
    setPlaybackQueue(strokes);
  };

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__lockup">
          <span className="app__eyebrow">An instrument disguised as a map</span>
          <h1 className="app__title">Sonic Cartographer</h1>
        </div>
        <p className="app__tagline">Draw ink on the chart. Every stroke becomes sound.</p>
      </header>

      <main className="app__stage">
        <Canvas
          key={clearKey}
          activeInkId={activeInkId}
          onStrokeComplete={handleStrokeComplete}
          playbackQueue={playbackQueue}
          onPlaybackDone={() => {
            setIsPlaying(false);
            setPlaybackQueue(null);
          }}
        />
        <div className="compass-dock">
          <CompassControl isPlaying={isPlaying} disabled={strokes.length === 0} onToggle={handleTogglePlay} />
        </div>
      </main>

      <Toolbar
        activeInkId={activeInkId}
        onSelectInk={setActiveInkId}
        title={title}
        onTitleChange={setTitle}
        onSave={handleSave}
        onClear={handleClear}
        onOpenGallery={() => setGalleryOpen(true)}
        canSave={strokes.length > 0}
        saving={saving}
      />
      {saveNote && <p className="app__save-note">{saveNote}</p>}

      <Gallery
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        paintings={paintings}
        loading={galleryLoading}
        error={galleryError}
        onLoad={handleLoadPainting}
        onDelete={handleDeletePainting}
      />
    </div>
  );
}
