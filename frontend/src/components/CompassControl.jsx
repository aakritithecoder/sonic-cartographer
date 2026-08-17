export default function CompassControl({ isPlaying, disabled, onToggle }) {
  return (
    <button
      type="button"
      className={`compass ${isPlaying ? "compass--playing" : ""}`}
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Stop playing this chart" : "Play this chart back"}
      title={isPlaying ? "Stop" : "Play chart"}
    >
      <svg viewBox="0 0 100 100" className="compass__svg" aria-hidden="true">
        <circle cx="50" cy="50" r="47" className="compass__ring-outer" />
        <circle cx="50" cy="50" r="38" className="compass__ring-inner" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="50"
            y1="50"
            x2="50"
            y2="7"
            className="compass__tick"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <text x="50" y="16" className="compass__label" textAnchor="middle">N</text>
        <g className="compass__needle">
          <polygon points="50,18 44,50 50,50" className="compass__needle-half compass__needle-half--dark" />
          <polygon points="50,18 56,50 50,50" className="compass__needle-half compass__needle-half--brass" />
          <polygon points="50,82 44,50 50,50" className="compass__needle-half compass__needle-half--dark" />
          <polygon points="50,82 56,50 50,50" className="compass__needle-half compass__needle-half--brass" />
        </g>
        <circle cx="50" cy="50" r="4" className="compass__pivot" />
      </svg>
      <span className="compass__caption">{isPlaying ? "Playing" : "Play"}</span>
    </button>
  );
}
