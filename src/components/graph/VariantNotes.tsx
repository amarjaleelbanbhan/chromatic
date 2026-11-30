"use client";

import type { Graph } from "@/lib/graph";

interface VariantNotesProps {
  params: Record<string, unknown>;
}

function asGraph(value: unknown): Graph | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<Graph>;
  if (!Array.isArray(candidate.vertices) || !Array.isArray(candidate.edges)) return null;
  return candidate as Graph;
}

function asStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is string => typeof item === "string");
}

function asPrefs(value: unknown): Record<string, string[]> | null {
  if (!value || typeof value !== "object") return null;
  const out: Record<string, string[]> = {};
  for (const [key, list] of Object.entries(value as Record<string, unknown>)) {
    if (Array.isArray(list)) {
      out[key] = list.filter((item): item is string => typeof item === "string");
    }
  }
  return Object.keys(out).length > 0 ? out : null;
}

const TRACE_MODES: Record<string, string> = {
  walk: "Walk (edges and vertices may repeat)",
  trail: "Trail (edges must be distinct)",
  path: "Simple path (vertices must be distinct)",
  cycle: "Simple cycle (closed path)",
};

export function VariantNotes({ params }: VariantNotesProps) {
  const partnerGraph = asGraph(params.partnerGraph);
  const primalGraph = asGraph(params.primalGraph);
  const proposers = asStringArray(params.proposers);
  const proposerPrefs = asPrefs(params.proposerPrefs);
  const receiverPrefs = asPrefs(params.receiverPrefs);
  const certificate = asStringArray(params.certificate);
  const kind = String(params.validationKind ?? "");

  const rules: string[] = [];
  if (typeof params.traceMode === "string" && TRACE_MODES[params.traceMode]) {
    rules.push(`Route type: ${TRACE_MODES[params.traceMode]}`);
  }
  if (params.targetType === "bridge") rules.push("Target: bridges (edges)");
  if (params.targetType === "articulation") rules.push("Target: articulation vertices");
  if (params.targetMode === "independent") rules.push("Target: maximum independent set");
  if (params.targetMode === "cover") rules.push("Target: minimum vertex cover");
  if (typeof params.targetSize === "number") rules.push(`Target size: ${params.targetSize}`);
  if (typeof params.maxColors === "number") rules.push(`Colour limit: ${params.maxColors}`);
  if (typeof params.requireCycle === "boolean") {
    rules.push(params.requireCycle ? "Route must close the cycle" : "Open path (do not return to start)");
  }
  if (params.requireCircuit === true) rules.push("Tour must return to its start");

  const hasNotes =
    Boolean(partnerGraph) ||
    Boolean(primalGraph) ||
    Boolean(proposerPrefs) ||
    Boolean(receiverPrefs) ||
    Boolean(certificate) ||
    rules.length > 0;

  if (!hasNotes) return null;

  return (
    <div className="mt-3 space-y-3 rounded-md border-3 border-outline bg-surface-0 p-3">
      {rules.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-text-muted">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}

      {partnerGraph && (
        <GraphThumbnail
          graph={partnerGraph}
          title="Partner graph"
          caption="Compare this diagram with the playfield above."
        />
      )}

      {primalGraph && (
        <GraphThumbnail
          graph={primalGraph}
          title="Primal graph"
          caption="Build the dual: one vertex per face, one edge per shared border."
        />
      )}

      {proposerPrefs && receiverPrefs && proposers && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PreferenceList title="Proposers' preferences" order={proposers} prefs={proposerPrefs} />
          <PreferenceList
            title="Receivers' preferences"
            order={Object.keys(receiverPrefs)}
            prefs={receiverPrefs}
          />
        </div>
      )}

      {certificate && (
        <p className="font-mono text-xs text-text-primary">
          <span className="text-text-muted">Certificate under test: </span>
          {`{${certificate.join(", ")}}`}
          {typeof params.certType === "string" ? ` — is it a valid ${params.certType}?` : ""}
        </p>
      )}

      {kind === "select-forbidden-subdivision" && (
        <p className="font-mono text-xs text-text-muted">
          Suppress degree-2 vertices, then compare the core with K5 or K3,3.
        </p>
      )}
    </div>
  );
}

function PreferenceList({
  title,
  order,
  prefs,
}: {
  title: string;
  order: string[];
  prefs: Record<string, string[]>;
}) {
  return (
    <div className="rounded-sm border-2 border-outline bg-surface-1 p-2 font-mono text-xs">
      <div className="mb-1 text-text-muted">{title}</div>
      <ul className="space-y-0.5 text-text-primary">
        {order.map((id) => (
          <li key={id}>
            <span className="font-bold">{id}</span>
            <span className="text-text-muted">: </span>
            {(prefs[id] ?? []).join(" > ")}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GraphThumbnail({
  graph,
  title,
  caption,
}: {
  graph: Graph;
  title: string;
  caption: string;
}) {
  const width = 340;
  const height = 180;
  const pad = 28;
  if (graph.vertices.length === 0) {
    return (
      <p className="font-mono text-xs text-text-muted">{title}: empty graph.</p>
    );
  }
  const xs = graph.vertices.map((vertex) => vertex.x);
  const ys = graph.vertices.map((vertex) => vertex.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY, 0.5);
  const offsetX = (width - spanX * scale) / 2 - minX * scale;
  const offsetY = (height - spanY * scale) / 2 - minY * scale;
  const map = (x: number, y: number) => ({ x: x * scale + offsetX, y: y * scale + offsetY });
  const byId = new Map(graph.vertices.map((vertex) => [vertex.id, vertex]));

  return (
    <figure className="space-y-1">
      <figcaption className="font-mono text-xs font-bold text-text-primary">{title}</figcaption>
      <div className="overflow-x-auto rounded-sm border-2 border-outline bg-surface-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full min-w-[280px]"
          role="img"
          aria-label={`${title}: ${graph.vertices.length} vertices and ${graph.edges.length} edges`}
        >
          {graph.edges.map((edge) => {
            const from = byId.get(edge.from);
            const to = byId.get(edge.to);
            if (!from || !to) return null;
            const a = map(from.x, from.y);
            const b = map(to.x, to.y);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const start = { x: a.x + ux * 12, y: a.y + uy * 12 };
            const end = { x: b.x - ux * (graph.directed ? 16 : 12), y: b.y - uy * (graph.directed ? 16 : 12) };
            return (
              <g key={edge.id}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="var(--text-muted)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                {graph.directed && (
                  <polygon
                    points={`${b.x - ux * 12},${b.y - uy * 12} ${end.x - uy * 5},${end.y + ux * 5} ${end.x + uy * 5},${end.y - ux * 5}`}
                    fill="var(--text-muted)"
                  />
                )}
              </g>
            );
          })}
          {graph.vertices.map((vertex) => {
            const point = map(vertex.x, vertex.y);
            return (
              <g key={vertex.id} transform={`translate(${point.x}, ${point.y})`}>
                <circle r={12} fill="var(--surface-2)" stroke="var(--outline)" strokeWidth={2.5} />
                <text
                  x={0}
                  y={1}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="var(--text-primary)"
                  className="font-mono text-[10px] font-bold"
                >
                  {vertex.label ?? vertex.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="text-xs text-text-muted">{caption}</p>
    </figure>
  );
}
