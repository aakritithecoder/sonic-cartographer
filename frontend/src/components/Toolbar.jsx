import { INK_WELLS } from "../inkWells.js";

export default function Toolbar({
  activeInkId,
  onSelectInk,
  title,
  onTitleChange,
  onSave,
  onClear,
  onOpenGallery,
  canSave,
  saving,
}) {
  const activeWell = INK_WELLS.find((w) => w.id === activeInkId);

  return (
    <div className="toolbar">
      <div className="toolbar__wells" role="radiogroup" aria-label="Ink well, choose a voice">
        {INK_WELLS.map((well) => (
          <button
            key={well.id}
            type="button"
            role="radio"
            aria-checked={well.id === activeInkId}
            className={`ink-well ${well.id === activeInkId ? "ink-well--active" : ""}`}
            style={{ "--well-color": well.hex }}
            onClick={() => onSelectInk(well.id)}
            title={`${well.name} — ${well.description}`}
          >
            <span className="ink-well__dot" />
          </button>
        ))}
        <span className="toolbar__well-caption">
          {activeWell.name} <span className="toolbar__well-desc">— {activeWell.description}</span>
        </span>
      </div>

      <div className="toolbar__actions">
        <input
          className="toolbar__title-input"
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Name this chart…"
          maxLength={60}
          aria-label="Chart title"
        />
        <button type="button" className="btn btn--ghost" onClick={onOpenGallery}>
          Atlas
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClear}>
          Clear
        </button>
        <button type="button" className="btn btn--brass" onClick={onSave} disabled={!canSave || saving}>
          {saving ? "Charting…" : "Save chart"}
        </button>
      </div>
    </div>
  );
}
