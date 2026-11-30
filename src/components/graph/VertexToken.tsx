"use client";

import type { PointerEvent } from "react";
import { COLOR_BLIND_GLYPHS, type GlyphShape } from "@/lib/design/tokens";
import type { Vertex } from "@/lib/graph/types";

export type VertexVisualState = "idle" | "selected" | "visited" | "queued" | "current" | "rejected";

interface VertexTokenProps {
  vertex: Vertex;
  state: VertexVisualState;
  colorIndex?: number;
  showGlyph: boolean;
  isFocused: boolean;
  draggable: boolean;
  onPointerDown: (e: PointerEvent<SVGGElement>) => void;
  onClick: () => void;
}

const ASSIGNMENT_COLORS = [
  { fill: "#E0413A", text: "#0A0B10" },
  { fill: "#F2C12E", text: "#0A0B10" },
  { fill: "#33B06B", text: "#0A0B10" },
  { fill: "#2365BA", text: "#F5F2EA" },
  { fill: "#8E4BD0", text: "#F5F2EA" },
  { fill: "#EC5FA3", text: "#0A0B10" },
];

function renderSmallGlyph(shape: GlyphShape, stroke: string) {
  switch (shape) {
    case "circle":
      return <circle cx="0" cy="0" r="4" fill="none" stroke={stroke} strokeWidth="2" />;
    case "square":
      return <rect x="-3.5" y="-3.5" width="7" height="7" fill="none" stroke={stroke} strokeWidth="2" />;
    case "triangle":
      return <polygon points="0,-4.5 4.2,3.5 -4.2,3.5" fill="none" stroke={stroke} strokeWidth="2" />;
    case "diamond":
      return <polygon points="0,-4.5 4.5,0 0,4.5 -4.5,0" fill="none" stroke={stroke} strokeWidth="2" />;
    case "cross":
      return <path d="M-3.5,-3.5 L3.5,3.5 M3.5,-3.5 L-3.5,3.5" stroke={stroke} strokeWidth="2" />;
    case "hex":
      return <polygon points="0,-4.5 4,-2 4,2 0,4.5 -4,2 -4,-2" fill="none" stroke={stroke} strokeWidth="2" />;
    case "ring":
      return (
        <>
          <circle cx="0" cy="0" r="4" fill="none" stroke={stroke} strokeWidth="1.5" />
          <circle cx="0" cy="0" r="1.5" fill={stroke} />
        </>
      );
    case "slash":
      return <line x1="-4" y1="4" x2="4" y2="-4" stroke={stroke} strokeWidth="2.2" />;
  }
}

export function VertexToken({
  vertex,
  state,
  colorIndex,
  showGlyph,
  isFocused,
  draggable,
  onPointerDown,
  onClick,
}: VertexTokenProps) {
  const radius = 23;
  const lifted = state === "selected" || state === "current";
  const liftY = lifted ? -3 : 0;
  const shadowOffset = lifted ? 7 : 4;

  const assigned = colorIndex !== undefined ? ASSIGNMENT_COLORS[colorIndex % ASSIGNMENT_COLORS.length] : null;
  const faceFill = assigned
    ? assigned.fill
    : state === "selected" || state === "current"
      ? "var(--accent)"
      : state === "visited"
        ? "var(--accent-dark)"
        : state === "rejected"
          ? "var(--surface-3)"
          : "var(--surface-2)";

  const textFill = assigned
    ? assigned.text
    : state === "selected" || state === "current"
      ? "var(--accent-text)"
      : "var(--text-primary)";

  const glyphShape =
    colorIndex !== undefined
      ? COLOR_BLIND_GLYPHS[colorIndex % COLOR_BLIND_GLYPHS.length]
      : state === "visited"
        ? "circle"
        : state === "queued"
          ? "square"
          : state === "current"
            ? "diamond"
            : state === "rejected"
              ? "cross"
              : null;

  return (
    <g
      transform={`translate(${vertex.x}, ${vertex.y + liftY})`}
      onPointerDown={onPointerDown}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`${draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"} select-none`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }
      }}
      aria-label={`Vertex ${vertex.label ?? vertex.id}, state ${state}`}
    >
      {/* Hard offset shadow */}
      <circle cx={0} cy={shadowOffset} r={radius} fill="var(--outline)" />

      {/* Keyboard focus ring */}
      {isFocused && (
        <circle
          cx={0}
          cy={0}
          r={radius + 6}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={3}
          strokeDasharray="6 4"
        />
      )}

      {/* Non-color state ring */}
      {state === "queued" && (
        <circle
          cx={0}
          cy={0}
          r={radius + 4}
          fill="none"
          stroke="var(--text-primary)"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      )}

      {/* Main vertex face */}
      <circle
        cx={0}
        cy={0}
        r={radius}
        fill={faceFill}
        stroke="var(--outline)"
        strokeWidth={3}
      />

      {/* 1px lighter top edge highlight */}
      <path
        d={`M ${-radius + 5} ${-4} A ${radius - 3} ${radius - 3} 0 0 1 ${radius - 5} ${-4}`}
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={1.5}
        strokeLinecap="round"
      />

      {/* Centered mono label */}
      <text
        x={0}
        y={1}
        textAnchor="middle"
        dominantBaseline="central"
        fill={textFill}
        className="font-mono text-sm font-bold"
      >
        {vertex.label ?? vertex.id}
      </text>

      {/* Non-color glyph indicator */}
      {(showGlyph || colorIndex !== undefined || state === "rejected") && glyphShape && (
        <g transform={`translate(${radius - 4}, ${-radius + 4})`}>
          <circle cx={0} cy={0} r={7.5} fill="var(--surface-0)" stroke="var(--outline)" strokeWidth={2} />
          {renderSmallGlyph(glyphShape, "var(--text-primary)")}
        </g>
      )}
    </g>
  );
}
