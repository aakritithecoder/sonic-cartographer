import { useEffect, useRef } from "react";
import p5 from "p5";
import { INK_WELLS, getInkWell } from "../inkWells.js";
import { ensureAudioStarted, triggerNoteForPoint } from "../soundEngine.js";

const SAMPLE_INTERVAL_MS = 55; // how often a moving pointer spawns a new sound point
const PARCHMENT = "#EDE6D6";
const INK_LINE_ALPHA = 210;

export default function Canvas({ activeInkId, onStrokeComplete, playbackQueue, onPlaybackDone }) {
  const containerRef = useRef(null);
  const p5Ref = useRef(null);
  const stateRef = useRef({
    activeInkId,
    currentStroke: null,
    lastSampleAt: 0,
    rings: [],
    committedStrokes: [], // strokes already drawn to the permanent ink layer
    inkLayer: null,
  });

  // Keep the sketch's view of the active ink color in sync with React state
  // without tearing down the p5 instance on every color change.
  useEffect(() => {
    stateRef.current.activeInkId = activeInkId;
  }, [activeInkId]);

  // Drive playback: when a new queue of strokes arrives, replay them with
  // their original relative timing, drawing ink and triggering notes.
  useEffect(() => {
    if (!playbackQueue || playbackQueue.length === 0) return;
    const timers = [];
    const state = stateRef.current;

    const events = [];
    playbackQueue.forEach((stroke) => {
      stroke.points.forEach((pt, i) => {
        events.push({
          t: pt.t,
          x: pt.x,
          y: pt.y,
          inkId: stroke.inkId,
          isFirst: i === 0,
          prev: i > 0 ? stroke.points[i - 1] : null,
        });
      });
    });
    events.sort((a, b) => a.t - b.t);

    events.forEach((evt) => {
      const timer = setTimeout(() => {
        const canvasH = p5Ref.current ? p5Ref.current.height : 600;
        triggerNoteForPoint({ inkId: evt.inkId, y: evt.y, canvasHeight: canvasH, velocity: 0.6 });
        state.rings.push({ x: evt.x, y: evt.y, radius: 2, alpha: 160, inkId: evt.inkId });
        if (evt.prev && p5Ref.current) {
          const well = getInkWell(evt.inkId);
          const g = state.inkLayer;
          g.stroke(well.hex);
          g.strokeWeight(2.4);
          g.line(evt.prev.x, evt.prev.y, evt.x, evt.y);
        }
      }, evt.t);
      timers.push(timer);
    });

    const totalDuration = events.length ? events[events.length - 1].t + 400 : 0;
    const doneTimer = setTimeout(() => {
      onPlaybackDone?.();
    }, totalDuration);
    timers.push(doneTimer);

    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playbackQueue]);

  useEffect(() => {
    const sketch = (p) => {
      p.setup = () => {
        const rect = containerRef.current.getBoundingClientRect();
        p.createCanvas(rect.width, rect.height).parent(containerRef.current);
        stateRef.current.inkLayer = p.createGraphics(rect.width, rect.height);
        p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
      };

      p.windowResized = () => {
        const rect = containerRef.current.getBoundingClientRect();
        p.resizeCanvas(rect.width, rect.height);
        const old = stateRef.current.inkLayer;
        const fresh = p.createGraphics(rect.width, rect.height);
        fresh.image(old, 0, 0);
        stateRef.current.inkLayer = fresh;
      };

      const pointFromEvent = () => ({
        x: p.mouseX,
        y: p.mouseY,
      });

      const inBounds = (pt) => pt.x >= 0 && pt.y >= 0 && pt.x <= p.width && pt.y <= p.height;

      p.mousePressed = async () => {
        const pt = pointFromEvent();
        if (!inBounds(pt)) return;
        await ensureAudioStarted();
        const startTime = performance.now();
        stateRef.current.currentStroke = {
          inkId: stateRef.current.activeInkId,
          startedAt: startTime,
          points: [{ x: pt.x, y: pt.y, t: 0 }],
        };
        stateRef.current.lastSampleAt = startTime;
        triggerNoteForPoint({
          inkId: stateRef.current.activeInkId,
          y: pt.y,
          canvasHeight: p.height,
          velocity: 0.8,
        });
        stateRef.current.rings.push({ x: pt.x, y: pt.y, radius: 2, alpha: 180, inkId: stateRef.current.activeInkId });
      };

      p.mouseDragged = () => {
        const stroke = stateRef.current.currentStroke;
        if (!stroke) return;
        const pt = pointFromEvent();
        if (!inBounds(pt)) return;

        const now = performance.now();
        const prev = stroke.points[stroke.points.length - 1];

        const g = stateRef.current.inkLayer;
        const well = getInkWell(stroke.inkId);
        g.stroke(well.hex);
        g.strokeWeight(2.4);
        g.line(prev.x, prev.y, pt.x, pt.y);

        if (now - stateRef.current.lastSampleAt >= SAMPLE_INTERVAL_MS) {
          stateRef.current.lastSampleAt = now;
          const speed = p.dist(prev.x, prev.y, pt.x, pt.y);
          const velocity = Math.min(0.4 + speed / 60, 1);
          stroke.points.push({ x: pt.x, y: pt.y, t: Math.round(now - stroke.startedAt) });
          triggerNoteForPoint({ inkId: stroke.inkId, y: pt.y, canvasHeight: p.height, velocity });
          stateRef.current.rings.push({ x: pt.x, y: pt.y, radius: 2, alpha: 150, inkId: stroke.inkId });
        }
      };

      p.mouseReleased = () => {
        const stroke = stateRef.current.currentStroke;
        if (!stroke) return;
        if (stroke.points.length >= 2) {
          stateRef.current.committedStrokes.push(stroke);
          onStrokeComplete?.(stroke);
        }
        stateRef.current.currentStroke = null;
      };

      p.draw = () => {
        p.background(PARCHMENT);
        drawParchmentTexture(p);
        p.image(stateRef.current.inkLayer, 0, 0);

        // ripple rings — the visible echo of every triggered note
        const rings = stateRef.current.rings;
        for (let i = rings.length - 1; i >= 0; i--) {
          const ring = rings[i];
          const well = getInkWell(ring.inkId);
          p.noFill();
          p.stroke(well.hex + Math.floor(ring.alpha).toString(16).padStart(2, "0"));
          p.strokeWeight(1.2);
          p.circle(ring.x, ring.y, ring.radius * 2);
          ring.radius += 1.6;
          ring.alpha -= 4.5;
          if (ring.alpha <= 0) rings.splice(i, 1);
        }
      };
    };

    const instance = new p5(sketch);
    p5Ref.current = instance;
    return () => instance.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} className="canvas-stage" role="img" aria-label="Ink canvas that generates sound as you draw" />;
}

// Faint noise dots to keep the parchment from reading as a flat color fill.
function drawParchmentTexture(p) {
  p.push();
  p.noStroke();
  const seedCount = 90;
  p.randomSeed(42);
  for (let i = 0; i < seedCount; i++) {
    const x = p.noise(i * 12.3) * p.width;
    const y = p.noise(i * 7.7 + 100) * p.height;
    p.fill(90, 78, 55, 10);
    p.circle(x, y, p.noise(i) * 40 + 10);
  }
  p.pop();
}
