import { WORLD_ORDER, type WorldId } from "@/lib/design/tokens";
import { WORLD_PALETTE } from "@/lib/design/palette";

interface LogoMarkProps {
  restoredWorlds: Partial<Record<WorldId, boolean>>;
  size?: number;
}

const NODE_COORDS: Record<WorldId, { x: number; y: number }> = {
  red: { x: 8, y: 20 },
  orange: { x: 16, y: 20 },
  yellow: { x: 24, y: 12 },
  green: { x: 33, y: 9 },
  blue: { x: 42, y: 9 },
  purple: { x: 51, y: 9 },
  pink: { x: 60, y: 13 },
  white: { x: 66, y: 20 },
  brown: { x: 30, y: 29 },
  grey: { x: 48, y: 29 },
  black: { x: 74, y: 23 },
};

const LOGO_EDGES: [WorldId, WorldId][] = [
  ["red", "orange"],
  ["orange", "yellow"],
  ["orange", "brown"],
  ["yellow", "green"],
  ["green", "blue"],
  ["blue", "purple"],
  ["purple", "pink"],
  ["pink", "white"],
  ["brown", "grey"],
  ["white", "black"],
  ["grey", "black"],
];

export function LogoMark({ restoredWorlds, size = 36 }: LogoMarkProps) {
  const width = Math.round(size * 2.25);
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 82 36"
      role="img"
      aria-label="Chromatic 11-world progress emblem"
      className="shrink-0"
    >
      {LOGO_EDGES.map(([from, to]) => {
        const a = NODE_COORDS[from];
        const b = NODE_COORDS[to];
        const lit = Boolean(restoredWorlds[from]);
        return (
          <line
            key={`${from}-${to}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={lit ? WORLD_PALETTE[from].base : "#4A4F61"}
            strokeWidth={2}
            strokeLinecap="round"
          />
        );
      })}
      {WORLD_ORDER.map((id) => {
        const pos = NODE_COORDS[id];
        const restored = Boolean(restoredWorlds[id]);
        const tokens = WORLD_PALETTE[id];
        return (
          <circle
            key={id}
            cx={pos.x}
            cy={pos.y}
            r={3.5}
            fill={restored ? tokens.base : tokens.grey}
            stroke={id === "black" && restored ? tokens.outlineAccent : "#0A0B10"}
            strokeWidth={1.6}
          />
        );
      })}
    </svg>
  );
}
