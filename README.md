# Sonic Cartographer

![Sonic Cartographer demo](./docs/demo.gif)
*Replace `docs/demo.gif` with a short screen recording of yourself drawing a stroke and pressing the compass to replay it — that's the whole pitch in 5 seconds.*

An instrument disguised as a map. Draw ink strokes onto a parchment canvas —
where you draw, what color you pick, and how fast you move all shape a
generative soundscape in real time. Save a drawing and it's stored as a
"chart" in your atlas; reopen one and it replays itself, ink and sound
together, like the map is remembering how it was drawn.

Built as a full-stack showcase: a small Node/Express API for persistence, and
a React + p5.js + Tone.js frontend for the interactive instrument itself.

## How it works

- **Ink wells, not just colors.** Each of the five inks (Verdigris, Brass,
  Coral, Deep Indigo, Bone) is tied to a distinct instrument voice and
  register — picking a color is picking a sound.
- **Position → pitch.** Higher up the canvas = brighter notes in that ink's
  scale; stroke speed shapes note velocity.
- **Ripple rings** mark every triggered note, so the sound has a visible echo.
- **The compass** in the corner is both decoration and the play/stop control —
  it spins while a chart plays itself back.
- **The atlas** (slide-out gallery) lists everything you've saved via the
  backend API, with delete support.

## Project structure

```
sonic-cartographer/
├── .devcontainer/       Codespaces configuration
├── backend/             Express API, JSON file storage
│   ├── server.js
│   ├── routes/paintings.js
│   └── data/paintings.json
└── frontend/             React + Vite app
    └── src/
        ├── App.jsx
        ├── inkWells.js       ink-to-instrument mapping
        ├── soundEngine.js    Tone.js instrument setup + note triggering
        └── components/
            ├── Canvas.jsx        p5.js drawing + ripple rendering
            ├── Toolbar.jsx       ink picker, save/clear
            ├── Gallery.jsx       saved charts drawer
            └── CompassControl.jsx
```

## Running it

### In GitHub Codespaces

Open this repo in a Codespace — the devcontainer installs both `backend` and
`frontend` dependencies automatically. Then, in the terminal:

```bash
npm run dev
```

This starts the API on port 3001 and the app on port 5173 together. Codespaces
will prompt you to open the forwarded 5173 port in your browser.

### Locally

```bash
npm run install:all
npm run dev
```

Then open http://localhost:5173. The Vite dev server proxies `/api` calls to
the Express backend on port 3001.

## Recording the demo GIF

A quick screen capture is enough — draw two or three strokes with different
ink wells, then hit the compass to show a chart replaying itself.

- **macOS:** `Cmd+Shift+5` to record a clip, or use a lightweight tool like
  [Kap](https://getkap.co) to export straight to GIF.
- **Windows:** [ScreenToGif](https://www.screentogif.com) records and exports
  a GIF in one step.
- **Any OS with ffmpeg:** record with your OS tool, then convert:
  ```bash
  ffmpeg -i demo.mov -vf "fps=12,scale=800:-1:flags=lanczos" docs/demo.gif
  ```

Keep it under ~10 seconds and a few MB — GitHub renders GIFs inline in the
README, but large files slow the page down.

## Notes

- Storage is a flat JSON file (`backend/data/paintings.json`) — plenty for a
  personal showcase, and easy to swap for a real database later.
- Tone.js requires a user gesture to start the audio context, so sound begins
  on your first stroke, not on page load.
