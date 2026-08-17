import { INK_WELLS } from "../inkWells.js";

export default function Gallery({ open, onClose, paintings, loading, error, onLoad, onDelete }) {
  return (
    <div className={`gallery ${open ? "gallery--open" : ""}`} aria-hidden={!open}>
      <div className="gallery__backdrop" onClick={onClose} />
      <div className="gallery__panel" role="dialog" aria-label="Atlas of saved charts">
        <div className="gallery__header">
          <h2 className="gallery__title">Atlas</h2>
          <button type="button" className="btn btn--ghost btn--small" onClick={onClose}>
            Close
          </button>
        </div>

        {loading && <p className="gallery__empty">Reading the archive…</p>}
        {error && <p className="gallery__empty gallery__empty--error">{error}</p>}
        {!loading && !error && paintings.length === 0 && (
          <p className="gallery__empty">No charts saved yet. Draw something, then save it here.</p>
        )}

        <ul className="gallery__list">
          {paintings.map((painting) => (
            <li key={painting.id} className="gallery__item">
              <button
                type="button"
                className="gallery__item-main"
                onClick={() => onLoad(painting.id)}
              >
                <span className="gallery__item-palette">
                  {(painting.palette || []).slice(0, 5).map((inkId) => {
                    const well = INK_WELLS.find((w) => w.id === inkId);
                    return (
                      <span
                        key={inkId}
                        className="gallery__item-swatch"
                        style={{ backgroundColor: well?.hex || "#888" }}
                      />
                    );
                  })}
                </span>
                <span className="gallery__item-text">
                  <span className="gallery__item-title">{painting.title}</span>
                  <span className="gallery__item-meta">
                    {painting.strokeCount} strokes · {new Date(painting.createdAt).toLocaleDateString()}
                  </span>
                </span>
              </button>
              <button
                type="button"
                className="gallery__item-delete"
                onClick={() => onDelete(painting.id)}
                aria-label={`Delete ${painting.title}`}
                title="Delete"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
