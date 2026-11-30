import { hexToOklch, mixOklchHex, oklchToHex } from "./contrast";
import { SURFACES, type WorldId } from "./tokens";

export interface WorldColorTokens {
  id: WorldId;
  base: string;
  light: string;
  dark: string;
  grey: string;
  textOnColor: string;
  textRole: "ink" | "bone";
  outlineAccent?: string;
}

interface WorldSeed {
  base: string;
  textRole: "ink" | "bone";
  outlineAccent?: string;
}

// Blue is shifted slightly darker in OKLCH lightness from #2F7BDB to #2365BA
// so that bone text-on-color satisfies WCAG AA >= 4.5:1 while keeping the exact hue.
const WORLD_SEEDS: Record<WorldId, WorldSeed> = {
  red: { base: "#E0413A", textRole: "ink" },
  orange: { base: "#F08A24", textRole: "ink" },
  yellow: { base: "#F2C12E", textRole: "ink" },
  green: { base: "#33B06B", textRole: "ink" },
  blue: { base: "#2365BA", textRole: "bone" },
  purple: { base: "#8E4BD0", textRole: "bone" },
  pink: { base: "#EC5FA3", textRole: "ink" },
  brown: { base: "#94603F", textRole: "bone" },
  grey: { base: "#8F97A3", textRole: "ink" },
  white: { base: "#F5F2EA", textRole: "ink", outlineAccent: SURFACES.ink },
  black: { base: "#1A1A22", textRole: "bone", outlineAccent: "#ECE8DE" },
};

function deriveWorldTokens(id: WorldId, seed: WorldSeed): WorldColorTokens {
  const oklch = hexToOklch(seed.base);
  const light = oklchToHex({
    l: Math.min(0.95, oklch.l + 0.08),
    c: oklch.c * 0.92,
    h: oklch.h,
  });
  const dark = oklchToHex({
    l: Math.max(0.14, oklch.l - 0.1),
    c: oklch.c * 0.95,
    h: oklch.h,
  });
  const grey = oklchToHex({
    l: oklch.l,
    c: 0.008,
    h: oklch.h,
  });

  return {
    id,
    base: seed.base,
    light,
    dark,
    grey,
    textOnColor: seed.textRole === "ink" ? SURFACES.ink : SURFACES.bone,
    textRole: seed.textRole,
    outlineAccent: seed.outlineAccent,
  };
}

export const WORLD_PALETTE: Record<WorldId, WorldColorTokens> = {
  red: deriveWorldTokens("red", WORLD_SEEDS.red),
  orange: deriveWorldTokens("orange", WORLD_SEEDS.orange),
  yellow: deriveWorldTokens("yellow", WORLD_SEEDS.yellow),
  green: deriveWorldTokens("green", WORLD_SEEDS.green),
  blue: deriveWorldTokens("blue", WORLD_SEEDS.blue),
  purple: deriveWorldTokens("purple", WORLD_SEEDS.purple),
  pink: deriveWorldTokens("pink", WORLD_SEEDS.pink),
  brown: deriveWorldTokens("brown", WORLD_SEEDS.brown),
  grey: deriveWorldTokens("grey", WORLD_SEEDS.grey),
  white: deriveWorldTokens("white", WORLD_SEEDS.white),
  black: deriveWorldTokens("black", WORLD_SEEDS.black),
};

export function getRestoredWorldColor(world: WorldId, restoration: number): string {
  const tokens = WORLD_PALETTE[world];
  return mixOklchHex(tokens.grey, tokens.base, restoration);
}

export function buildWorldCssVariables(
  restoredWorlds: Partial<Record<WorldId, boolean>>,
  activeWorld?: WorldId
): Record<string, string> {
  const vars: Record<string, string> = {};
  (Object.keys(WORLD_PALETTE) as WorldId[]).forEach((id) => {
    const t = restoredWorlds[id] ? 1 : 0;
    const tokens = WORLD_PALETTE[id];
    vars[`--world-${id}`] = mixOklchHex(tokens.grey, tokens.base, t);
    vars[`--world-${id}-full`] = tokens.base;
    vars[`--world-${id}-grey`] = tokens.grey;
  });

  const accentWorld = activeWorld ?? "red";
  const accentTokens = WORLD_PALETTE[accentWorld];
  const isRestored = Boolean(restoredWorlds[accentWorld]);
  // Inside a world or level, use full world color if restored, or subtle active color while playing
  const mixAmount = activeWorld ? (isRestored ? 1 : 0.72) : isRestored ? 1 : 0;
  vars["--accent"] = mixOklchHex(accentTokens.grey, accentTokens.base, mixAmount);
  vars["--accent-light"] = mixOklchHex(accentTokens.grey, accentTokens.light, mixAmount);
  vars["--accent-dark"] = mixOklchHex(accentTokens.grey, accentTokens.dark, mixAmount);
  vars["--accent-text"] = accentTokens.textOnColor;

  return vars;
}
