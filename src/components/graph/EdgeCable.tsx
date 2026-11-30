"use client";

import type { Edge, Vertex } from "@/lib/graph/types";

interface EdgeCableProps {
  edge: Edge;
  from: Vertex;
  to: Vertex;
  directed: boolean;
  selected: boolean;
  highlighted: boolean;
  colorIndex?: number;
  flowValue?: number;
  parallelOffset?: number;
  onClick: () => void;
}

const EDGE_PALETTE = ["#E0413A", "#F2C12E", "#33B06B", "#2365BA", "#8E4BD0"];

export function EdgeCable({
  edge,
  from,
  to,
  directed,
  selected,
  highlighted,
  colorIndex,
  flowValue,
  parallelOffset = 0,
  onClick,
}: EdgeCableProps) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const r = 24;
  const startX = from.x + (dx / len) * r;
  const startY = from.y + (dy / len) * r;
  const endX = to.x - (dx / len) * (directed ? r + 8 : r);
  const endY = to.y - (dy / len) * (directed ? r + 8 : r);

  const midX = (startX + endX) / 2 + nx * parallelOffset;
  const midY = (startY + endY) / 2 + ny * parallelOffset;

  const pathD =
    parallelOffset === 0
      ? `M ${startX} ${startY} L ${endX} ${endY}`
      : `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`;

  const innerStroke =
    colorIndex !== undefined
      ? EDGE_PALETTE[colorIndex % EDGE_PALETTE.length]
      : selected || highlighted
        ? "var(--accent)"
        : "#6B7285";

  // Solid arrowhead points for directed edges
  const angle = Math.atan2(endY - midY, endX - midX);
  const tipX = to.x - (dx / len) * (r + 1);
  const tipY = to.y - (dy / len) * (r + 1);
  const headLen = 11;
  const headSpread = 0.45;
  const ax1 = tipX - headLen * Math.cos(angle - headSpread);
  const ay1 = tipY - headLen * Math.sin(angle - headSpread);
  const ax2 = tipX - headLen * Math.cos(angle + headSpread);
  const ay2 = tipY - headLen * Math.sin(angle + headSpread);

  // Only flow levels render `flowValue`. Showing "0/capacity" on ordinary
  // weighted graphs made every playground edge look like an empty pipe.
  const tagText =
    flowValue !== undefined && edge.capacity !== undefined
      ? `${flowValue}/${edge.capacity}`
      : edge.weight !== undefined
        ? String(edge.weight)
        : edge.capacity !== undefined
          ? String(edge.capacity)
          : null;

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }
      }}
      aria-label={`Edge ${edge.from} to ${edge.to}${tagText ? `, value ${tagText}` : ""}`}
    >
      {/* Wide hit target */}
      <path d={pathD} fill="none" stroke="transparent" strokeWidth={22} />

      {/* Outer dark cable stroke */}
      <path
        d={pathD}
        fill="none"
        stroke="var(--outline)"
        strokeWidth={selected ? 11 : 9}
        strokeLinecap="round"
      />

      {/* Inner colored cable stroke */}
      <path
        d={pathD}
        fill="none"
        stroke={innerStroke}
        strokeWidth={selected ? 5.5 : 4}
        strokeLinecap="round"
        strokeDasharray={highlighted && !selected ? "8 5" : undefined}
      />

      {/* Solid directed arrowhead */}
      {directed && (
        <polygon
          points={`${tipX},${tipY} ${ax1},${ay1} ${ax2},${ay2}`}
          fill={innerStroke}
          stroke="var(--outline)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}

      {/* Midpoint mono tag */}
      {tagText && (
        <g transform={`translate(${midX}, ${midY})`}>
          <rect
            x={-18}
            y={-11}
            width={36}
            height={22}
            rx={3}
            fill="var(--surface-0)"
            stroke="var(--outline)"
            strokeWidth={2.5}
          />
          <text
            x={0}
            y={1}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--text-primary)"
            className="font-mono text-xs font-bold"
          >
            {tagText}
          </text>
        </g>
      )}
    </g>
  );
}
