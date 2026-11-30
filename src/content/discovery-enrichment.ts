import type { WorldId } from "@/lib/design/tokens";

export type ConceptKind = "Definition" | "Theorem" | "Algorithm" | "Heuristic" | "Complexity";

export interface DiscoveryEnrichment {
  kind: ConceptKind;
  application: string;
  misconception: string;
  relatedIds: string[];
}

const WORLD_DEFAULTS: Record<WorldId, Omit<DiscoveryEnrichment, "relatedIds">> = {
  red: {
    kind: "Definition",
    application: "Modeling social networks, software dependencies, and road intersections.",
    misconception: "Assuming two drawings with different vertex layouts represent different graphs.",
  },
  orange: {
    kind: "Algorithm",
    application: "Web crawlers, network reachability diagnostics, and single-point-of-failure analysis.",
    misconception: "Assuming DFS finds shortest paths in unweighted graphs (only BFS guarantees fewest edges).",
  },
  yellow: {
    kind: "Theorem",
    application: "Fiber-optic cable layout, electrical grid design, and network broadcast trees.",
    misconception: "Thinking a minimum spanning tree also gives shortest paths between every pair of vertices.",
  },
  green: {
    kind: "Algorithm",
    application: "GPS navigation, internet packet routing (OSPF), and game AI pathfinding.",
    misconception: "Running Dijkstra on graphs with negative edge weights, where settled distances can still shrink.",
  },
  blue: {
    kind: "Theorem",
    application: "Bandwidth allocation, supply-chain logistics, and bipartite assignment reductions.",
    misconception: "Forgetting that residual back edges allow canceling an earlier greedy push to reach max flow.",
  },
  purple: {
    kind: "Theorem",
    application: "Medical residency matching (NRMP), task-to-server assignment, and ad slot allocation.",
    misconception: "Confusing a maximal matching (no single edge can be added) with a maximum matching (largest overall).",
  },
  pink: {
    kind: "Theorem",
    application: "Compiler register allocation, exam timetabling, and wireless frequency assignment.",
    misconception: "Assuming greedy coloring always uses the minimum number of colors regardless of vertex order.",
  },
  brown: {
    kind: "Theorem",
    application: "Postal delivery routing, snowplow scheduling, and DNA fragment assembly.",
    misconception: "Confusing Euler circuits (every edge once, fast degree check) with Hamiltonian cycles (every vertex once, NP-complete).",
  },
  grey: {
    kind: "Algorithm",
    application: "Build-system task ordering, deadlock detection, and critical-path project scheduling.",
    misconception: "Thinking weak connectivity in a digraph means every vertex can reach every other vertex.",
  },
  white: {
    kind: "Theorem",
    application: "Printed circuit board (PCB) routing, GIS map rendering, and planar mesh duals.",
    misconception: "Believing a graph is non-planar just because one particular drawing has crossing edges.",
  },
  black: {
    kind: "Complexity",
    application: "Crew scheduling, protein structure alignment, and cryptographic hardness assumptions.",
    misconception: "Confusing 'verifiable in polynomial time (NP)' with 'impossible to check quickly'.",
  },
};

const OVERRIDES: Record<string, Partial<DiscoveryEnrichment>> = {
  "red-2": { kind: "Theorem", relatedIds: ["red-3", "red-4", "brown-2"] },
  "red-3": { kind: "Theorem", relatedIds: ["red-2", "grey-5"] },
  "red-4": { kind: "Theorem", relatedIds: ["red-2"] },
  "red-5": { kind: "Definition", relatedIds: ["red-6", "white-1"] },
  "red-6": { kind: "Definition", relatedIds: ["red-1", "orange-3"] },
  "orange-3": { kind: "Algorithm", relatedIds: ["orange-4", "orange-6", "green-1"] },
  "orange-4": { kind: "Algorithm", relatedIds: ["orange-3", "orange-5", "grey-1"] },
  "orange-5": { kind: "Definition", relatedIds: ["orange-2", "orange-4"] },
  "orange-6": { kind: "Algorithm", relatedIds: ["orange-3", "orange-4"] },
  "yellow-1": { kind: "Theorem", relatedIds: ["yellow-2", "orange-2"] },
  "yellow-2": { kind: "Theorem", relatedIds: ["yellow-1", "yellow-5"] },
  "yellow-3": { kind: "Algorithm", relatedIds: ["yellow-4", "yellow-6"] },
  "yellow-4": { kind: "Algorithm", relatedIds: ["yellow-3", "green-2"] },
  "yellow-5": { kind: "Algorithm", relatedIds: ["yellow-2"] },
  "green-2": { kind: "Algorithm", relatedIds: ["green-3", "green-6", "yellow-4"] },
  "green-3": { kind: "Theorem", relatedIds: ["green-2", "green-4"] },
  "green-4": { kind: "Algorithm", relatedIds: ["green-3", "green-5"] },
  "green-5": { kind: "Algorithm", relatedIds: ["green-4"] },
  "green-6": { kind: "Heuristic", relatedIds: ["green-2"] },
  "blue-2": { kind: "Algorithm", relatedIds: ["blue-1", "blue-3", "blue-5"] },
  "blue-3": { kind: "Algorithm", relatedIds: ["blue-2", "blue-5"] },
  "blue-5": { kind: "Theorem", relatedIds: ["blue-4", "purple-6"] },
  "blue-6": { kind: "Algorithm", relatedIds: ["purple-2", "black-6"] },
  "purple-3": { kind: "Theorem", relatedIds: ["purple-2", "blue-2"] },
  "purple-4": { kind: "Theorem", relatedIds: ["purple-1", "purple-2"] },
  "purple-5": { kind: "Algorithm", relatedIds: ["purple-2"] },
  "purple-6": { kind: "Algorithm", relatedIds: ["blue-5", "black-3"] },
  "pink-3": { kind: "Heuristic", relatedIds: ["pink-2", "pink-4"] },
  "pink-4": { kind: "Theorem", relatedIds: ["pink-2", "pink-3"] },
  "pink-6": { kind: "Theorem", relatedIds: ["pink-1", "pink-4"] },
  "brown-3": { kind: "Algorithm", relatedIds: ["brown-2", "grey-5"] },
  "brown-5": { kind: "Heuristic", relatedIds: ["brown-4", "black-5"] },
  "brown-6": { kind: "Algorithm", relatedIds: ["brown-2", "purple-6"] },
  "grey-2": { kind: "Algorithm", relatedIds: ["grey-1", "grey-6"] },
  "grey-3": { kind: "Algorithm", relatedIds: ["orange-2", "grey-1"] },
  "grey-4": { kind: "Theorem", relatedIds: ["brown-4"] },
  "grey-6": { kind: "Algorithm", relatedIds: ["grey-2", "green-1"] },
  "white-2": { kind: "Theorem", relatedIds: ["white-1", "white-3"] },
  "white-3": { kind: "Theorem", relatedIds: ["white-2", "white-4"] },
  "white-4": { kind: "Theorem", relatedIds: ["white-3"] },
  "white-6": { kind: "Theorem", relatedIds: ["pink-2", "white-5"] },
  "black-1": { kind: "Complexity", relatedIds: ["black-2", "black-6"] },
  "black-3": { kind: "Theorem", relatedIds: ["purple-6", "black-6"] },
  "black-4": { kind: "Heuristic", relatedIds: ["pink-3", "brown-5"] },
  "black-5": { kind: "Complexity", relatedIds: ["brown-4", "black-1"] },
  "black-6": { kind: "Complexity", relatedIds: ["black-1", "black-2", "black-3"] },
};

export function getDiscoveryEnrichment(id: string, world: WorldId): DiscoveryEnrichment {
  const base = WORLD_DEFAULTS[world];
  const ov = OVERRIDES[id] ?? {};
  return {
    kind: ov.kind ?? base.kind,
    application: ov.application ?? base.application,
    misconception: ov.misconception ?? base.misconception,
    relatedIds: ov.relatedIds ?? [],
  };
}
