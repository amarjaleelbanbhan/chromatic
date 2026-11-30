import type { WorldId } from "@/lib/design/tokens";
import type { Graph, VertexId } from "@/lib/graph/types";

export type MechanicId =
  | "build"
  | "select-count"
  | "traverse"
  | "pick-edges"
  | "assign"
  | "trace"
  | "embed"
  | "order"
  | "predict"
  | "compare";

export interface LevelVariant {
  graph: Graph;
  params: Record<string, unknown>;
  referenceSolution: unknown;
  /** Challenge-specific briefing; falls back to the main mission when omitted. */
  mission?: string;
  /** Challenge-specific hints; falls back to the main hints when omitted. */
  hints?: [string, string, string];
}

export interface Level {
  id: string;
  world: WorldId;
  order: number;
  title: string;
  mission: string;
  mechanic: MechanicId;
  graph: Graph;
  params: Record<string, unknown>;
  hints: [string, string, string];
  referenceSolution: unknown;
  challenge: LevelVariant;
  par: number;
  discoveryId: string;
}

export interface ValidationResult {
  valid: boolean;
  message: string;
  highlightVertices?: VertexId[];
  highlightEdges?: string[];
}
