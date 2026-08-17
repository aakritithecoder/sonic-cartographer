// Each ink well is both a drawing color and an instrument. Choosing a color
// on the canvas is choosing a voice for the soundscape — that pairing is the
// whole idea of Sonic Cartographer.

export const INK_WELLS = [
  {
    id: "verdigris",
    name: "Verdigris",
    hex: "#3E7C77",
    synthType: "pad",
    scale: ["C3", "D3", "Eb3", "G3", "Bb3", "C4", "D4", "Eb4"],
    description: "Slow tidal pads, for coastlines and long drifting strokes.",
  },
  {
    id: "brass",
    name: "Brass",
    hex: "#C9A44C",
    synthType: "pluck",
    scale: ["C4", "D4", "F4", "G4", "A4", "C5", "D5", "F5"],
    description: "Warm plucked tones, for trade routes and quick marks.",
  },
  {
    id: "coral",
    name: "Coral",
    hex: "#C1554A",
    synthType: "percussive",
    scale: ["C2", "Eb2", "F2", "G2", "Bb2"],
    description: "Urgent, percussive hits — for storm warnings and borders.",
  },
  {
    id: "indigo",
    name: "Deep Indigo",
    hex: "#3E5C8A",
    synthType: "sub",
    scale: ["C2", "D2", "F2", "G2", "Bb2", "C3"],
    description: "Low sustained drones, for trenches and deep water.",
  },
  {
    id: "bone",
    name: "Bone",
    hex: "#E4D9BF",
    synthType: "bell",
    scale: ["C5", "D5", "E5", "G5", "A5", "C6"],
    description: "Bright, sparse bells — for stars and waypoints.",
  },
];

export const DEFAULT_INK_ID = "brass";

export function getInkWell(id) {
  return INK_WELLS.find((w) => w.id === id) ?? INK_WELLS[0];
}
