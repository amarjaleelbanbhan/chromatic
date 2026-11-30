export const GAME_NAME = "Chromatic" as const;

export type WorldId =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "brown"
  | "grey"
  | "white"
  | "black";

export const WORLD_ORDER: readonly WorldId[] = [
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
  "brown",
  "grey",
  "white",
  "black",
] as const;

export const SURFACES = {
  surface0: "#12141C",
  surface1: "#1A1D28",
  surface2: "#232736",
  surface3: "#2E3347",
  outline: "#0A0B10",
  ink: "#0A0B10",
  bone: "#F5F2EA",
  textPrimary: "#ECE9E1",
  textMuted: "#A4A8B5",
} as const;

export const MOTION = {
  easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  easingTuple: [0.2, 0.8, 0.2, 1] as const,
  fastMs: 140,
  normalMs: 200,
  revealMs: 480,
} as const;

export type GlyphShape =
  | "circle"
  | "square"
  | "triangle"
  | "diamond"
  | "cross"
  | "hex"
  | "ring"
  | "slash";

export const COLOR_BLIND_GLYPHS: readonly GlyphShape[] = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "cross",
  "hex",
  "ring",
  "slash",
] as const;
