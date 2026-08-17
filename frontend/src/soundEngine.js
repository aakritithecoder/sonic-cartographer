import * as Tone from "tone";
import { INK_WELLS } from "./inkWells.js";

let started = false;
let reverb;
const voices = {};

// Lazily builds one Tone instrument per ink well, all routed through a shared
// reverb so every voice sounds like it belongs to the same "room" (the map).
function buildVoices() {
  reverb = new Tone.Reverb({ decay: 6, wet: 0.35 }).toDestination();

  voices.pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sine" },
    envelope: { attack: 0.6, decay: 0.3, sustain: 0.6, release: 2.2 },
    volume: -10,
  }).connect(reverb);

  voices.pluck = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.01, decay: 0.25, sustain: 0.05, release: 0.4 },
    volume: -8,
  }).connect(reverb);

  voices.percussive = new Tone.MembraneSynth({
    pitchDecay: 0.02,
    octaves: 3,
    envelope: { attack: 0.001, decay: 0.3, sustain: 0 },
    volume: -6,
  }).connect(reverb);

  voices.sub = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "sawtooth" },
    envelope: { attack: 1.2, decay: 0.4, sustain: 0.8, release: 3 },
    volume: -14,
  }).connect(new Tone.Filter(400, "lowpass").connect(reverb));

  voices.bell = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3.2,
    modulationIndex: 6,
    envelope: { attack: 0.005, decay: 1.2, sustain: 0, release: 1.5 },
    volume: -12,
  }).connect(reverb);
}

export async function ensureAudioStarted() {
  if (started) return;
  await Tone.start();
  buildVoices();
  started = true;
}

export function isAudioStarted() {
  return started;
}

// Given a point on a stroke, pick a note from that ink well's scale using the
// vertical position on the canvas (higher = brighter) and trigger it.
export function triggerNoteForPoint({ inkId, y, canvasHeight, velocity = 0.7 }) {
  if (!started) return;
  const well = INK_WELLS.find((w) => w.id === inkId) ?? INK_WELLS[0];
  const voice = voices[well.synthType];
  if (!voice) return;

  const normalized = Math.min(Math.max(1 - y / canvasHeight, 0), 1);
  const index = Math.floor(normalized * (well.scale.length - 1));
  const note = well.scale[index];

  if (well.synthType === "percussive") {
    voice.triggerAttackRelease(note, "16n", undefined, velocity);
  } else {
    const duration = well.synthType === "pad" || well.synthType === "sub" ? "2n" : "8n";
    voice.triggerAttackRelease(note, duration, undefined, velocity);
  }
}

export function releaseAll() {
  Object.values(voices).forEach((v) => {
    if (typeof v.releaseAll === "function") v.releaseAll();
  });
}
