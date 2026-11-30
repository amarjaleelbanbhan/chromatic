"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { buildResidualGraph, type VertexId } from "@/lib/graph";
import type { MechanicAction, MechanicState } from "@/lib/mechanics";
import { EdgeCable } from "./EdgeCable";
import { VertexToken, type VertexVisualState } from "./VertexToken";

interface PlayfieldProps {
  state: MechanicState;
  params: Record<string, unknown>;
  showGlyphs: boolean;
  showResidual?: boolean;
  highlightVertices?: VertexId[];
  highlightEdges?: string[];
  playbackVertices?: VertexId[];
  playbackEdges?: string[];
  onAction: (action: MechanicAction) => void;
  onUndo: () => void;
}

export function Playfield({
  state,
  params,
  showGlyphs,
  showResidual = false,
  highlightVertices = [],
  highlightEdges = [],
  playbackVertices = [],
  playbackEdges = [],
  onAction,
  onUndo,
}: PlayfieldProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<VertexId | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number>(0);

  const isEmbed = state.mechanic === "embed";
  const colorEdges = Boolean(params.colorEdges);
  const isFlow = params.validationKind === "assign-flow";

  const residualEdges = useMemo(
    () => (showResidual && isFlow ? buildResidualGraph(state.graph, state.assignments) : []),
    [showResidual, isFlow, state.graph, state.assignments]
  );

  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 760,
      y: ((clientY - rect.top) / rect.height) * 460,
    };
  }, []);

  useEffect(() => {
    if (focusedIdx >= state.graph.vertices.length) setFocusedIdx(0);
  }, [focusedIdx, state.graph.vertices.length]);

  useEffect(() => {
    const isInteractiveTarget = (target: HTMLElement | null): boolean => {
      if (!target) return false;
      if (target.isContentEditable) return true;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A", "OPTION"].includes(target.tagName)) {
        return true;
      }
      return Boolean(
        target.closest(
          "button, a, input, select, textarea, [role='button'], [role='tab'], [role='dialog'], [contenteditable='true']"
        )
      );
    };

    const isTextEntry = (target: HTMLElement | null): boolean => {
      if (!target) return false;
      if (target.isContentEditable) return true;
      return ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
    };

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      // Typing in the Ledger or a select must never be intercepted.
      if (isTextEntry(target)) return;
      if (document.querySelector('[role="dialog"]')) return;

      const token = target?.closest('[data-playfield="true"] g[role="button"]');
      const buttonLike = Boolean(
        target?.closest("button, a, [role='button'], [role='tab']")
      );
      const isNavigationKey =
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp" ||
        e.key === "Enter" ||
        e.key === " ";
      // Do not hijack Enter/Space/arrows from real buttons or links (that made
      // "Check Answer" also tap a vertex). Undo (Z) and Escape still work.
      if (isNavigationKey && (buttonLike || isInteractiveTarget(target)) && !token) return;

      const verts = state.graph.vertices;
      if (verts.length === 0) return;
      const safeIdx = Math.min(focusedIdx, verts.length - 1);

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIdx((prev) => (prev + 1) % verts.length);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIdx((prev) => (prev - 1 + verts.length) % verts.length);
      } else if (e.key === "Enter" || e.key === " ") {
        // Focused tokens handle their own activation.
        if (token) return;
        const current = verts[safeIdx];
        if (current) {
          e.preventDefault();
          onAction({ type: "tap-vertex", vertexId: current.id });
        }
      } else if (e.key === "z" || e.key === "Z") {
        e.preventDefault();
        onUndo();
      } else if (e.key === "Escape") {
        onAction({ type: "set-tool", tool: state.activeTool });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusedIdx, onAction, onUndo, state.activeTool, state.graph.vertices]);

  function handlePointerMove(e: PointerEvent<SVGSVGElement>) {
    if (!draggingId || !isEmbed) return;
    const pt = clientToSvg(e.clientX, e.clientY);
    onAction({ type: "drag-vertex", vertexId: draggingId, x: pt.x, y: pt.y });
  }

  function handlePointerUp() {
    if (draggingId) {
      onAction({ type: "end-drag" });
      setDraggingId(null);
    }
  }

  function handleCanvasClick(e: React.MouseEvent<SVGSVGElement>) {
    if (state.mechanic !== "build" || state.activeTool !== "add-vertex") return;
    const pt = clientToSvg(e.clientX, e.clientY);
    onAction({ type: "tap-canvas", x: pt.x, y: pt.y });
  }

  const vMap = new Map(state.graph.vertices.map((v) => [v.id, v]));

  const pairCounts = new Map<string, number>();
  const edgeOffsets = new Map<string, number>();
  for (const edge of state.graph.edges) {
    const key = [edge.from, edge.to].sort().join("|");
    const count = pairCounts.get(key) ?? 0;
    pairCounts.set(key, count + 1);
    const offset =
      count === 0 ? 0 : count % 2 === 1 ? 24 * Math.ceil(count / 2) : -24 * Math.ceil(count / 2);
    edgeOffsets.set(edge.id, offset);
  }

  function getVertexState(vid: VertexId): VertexVisualState {
    if (highlightVertices.includes(vid)) return "rejected";
    if (playbackVertices.includes(vid)) return "current";
    if (state.pendingEdgeStart === vid) return "current";
    if (state.sequence.length > 0 && state.sequence[state.sequence.length - 1] === vid) return "current";
    if (state.sequence.includes(vid)) return "visited";
    if (state.selectedVertices.includes(vid)) return "selected";
    return "idle";
  }

  return (
    <div className="relative w-full overflow-hidden border-3 border-outline bg-surface-1 shadow-hard chamfer-panel">
      <svg
        ref={svgRef}
        viewBox="0 0 760 460"
        className="block h-auto w-full touch-none select-none playfield-grid"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handleCanvasClick}
        role="application"
        aria-label="Interactive graph playfield"
        data-playfield="true"
      >
        {/* Original graph edges */}
        {state.graph.edges.map((edge) => {
          const from = vMap.get(edge.from);
          const to = vMap.get(edge.to);
          if (!from || !to) return null;
          return (
            <EdgeCable
              key={edge.id}
              edge={edge}
              from={from}
              to={to}
              directed={state.graph.directed}
              selected={state.selectedEdges.includes(edge.id) || playbackEdges.includes(edge.id)}
              highlighted={highlightEdges.includes(edge.id)}
              colorIndex={colorEdges ? state.assignments[edge.id] : undefined}
              flowValue={isFlow ? state.assignments[edge.id] ?? 0 : undefined}
              parallelOffset={edgeOffsets.get(edge.id) ?? 0}
              onClick={() => onAction({ type: "tap-edge", edgeId: edge.id })}
            />
          );
        })}

        {/* Live Residual Network Overlay (Blue flow levels) */}
        {showResidual &&
          residualEdges.map((re, idx) => {
            const from = vMap.get(re.from);
            const to = vMap.get(re.to);
            if (!from || !to) return null;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            const offset = re.isReverse ? 34 : -26;
            const r = 25;
            const sx = from.x + (dx / len) * r;
            const sy = from.y + (dy / len) * r;
            const ex = to.x - (dx / len) * (r + 8);
            const ey = to.y - (dy / len) * (r + 8);
            const mx = (sx + ex) / 2 + nx * offset;
            const my = (sy + ey) / 2 + ny * offset;
            const d = `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;
            const ang = Math.atan2(ey - my, ex - mx);
            const tipX = to.x - (dx / len) * (r + 1);
            const tipY = to.y - (dy / len) * (r + 1);
            const ax1 = tipX - 9 * Math.cos(ang - 0.45);
            const ay1 = tipY - 9 * Math.sin(ang - 0.45);
            const ax2 = tipX - 9 * Math.cos(ang + 0.45);
            const ay2 = tipY - 9 * Math.sin(ang + 0.45);
            const stroke = re.isReverse ? "#F2C12E" : "#33B06B";

            return (
              <g key={`res-${re.from}-${re.to}-${idx}`} className="pointer-events-none">
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={3}
                  strokeDasharray={re.isReverse ? "6 4" : undefined}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${tipX},${tipY} ${ax1},${ay1} ${ax2},${ay2}`}
                  fill={stroke}
                  stroke="#0A0B10"
                  strokeWidth={1.5}
                />
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x={-22}
                    y={-10}
                    width={44}
                    height={20}
                    rx={3}
                    fill="#0A0B10"
                    stroke={stroke}
                    strokeWidth={1.5}
                  />
                  <text
                    x={0}
                    y={1}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#F5F2EA"
                    className="font-mono text-[10px] font-bold"
                  >
                    {re.isReverse ? `undo ${re.residual}` : `+${re.residual}`}
                  </text>
                </g>
              </g>
            );
          })}

        {/* Vertices */}
        {state.graph.vertices.map((vertex, idx) => (
          <VertexToken
            key={vertex.id}
            vertex={vertex}
            state={getVertexState(vertex.id)}
            colorIndex={!colorEdges && !isFlow ? state.assignments[vertex.id] : undefined}
            showGlyph={showGlyphs}
            isFocused={idx === focusedIdx}
            draggable={isEmbed}
            onPointerDown={(e) => {
              if (isEmbed) {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDraggingId(vertex.id);
              }
            }}
            onClick={() => onAction({ type: "tap-vertex", vertexId: vertex.id })}
          />
        ))}
      </svg>
    </div>
  );
}
