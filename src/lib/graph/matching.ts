import { adjacencyList } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export interface BipartiteResult {
  bipartite: boolean;
  coloring: Record<VertexId, 0 | 1>;
  oddCycle: VertexId[] | null;
}

export function isBipartite(graph: Graph): BipartiteResult {
  const undirected: Graph = { ...graph, directed: false };
  const adj = adjacencyList(undirected);
  const color: Record<VertexId, 0 | 1> = {};
  const parent: Record<VertexId, VertexId | null> = {};

  for (const v of graph.vertices) {
    if (color[v.id] !== undefined) continue;
    color[v.id] = 0;
    parent[v.id] = null;
    const queue: VertexId[] = [v.id];

    while (queue.length > 0) {
      const u = queue.shift()!;
      for (const { to } of adj[u] ?? []) {
        if (color[to] === undefined) {
          color[to] = color[u] === 0 ? 1 : 0;
          parent[to] = u;
          queue.push(to);
        } else if (color[to] === color[u]) {
          // Reconstruct odd cycle through LCA in BFS tree
          const pathU: VertexId[] = [];
          const pathTo: VertexId[] = [];
          const seenU = new Set<VertexId>();
          let cur: VertexId | null = u;
          while (cur !== null) {
            pathU.push(cur);
            seenU.add(cur);
            cur = parent[cur] ?? null;
          }
          cur = to;
          while (cur !== null && !seenU.has(cur)) {
            pathTo.push(cur);
            cur = parent[cur] ?? null;
          }
          const lca = cur;
          const upU = lca ? pathU.slice(0, pathU.indexOf(lca) + 1) : pathU;
          const oddCycle = [...upU, ...pathTo.reverse()];
          return { bipartite: false, coloring: color, oddCycle };
        }
      }
    }
  }

  return { bipartite: true, coloring: color, oddCycle: null };
}

export interface MatchingResult {
  edgeIds: string[];
  pairs: [VertexId, VertexId][];
  steps: AlgorithmStep<{ matchedEdges: string[] }>[];
}

export function maxMatching(graph: Graph): MatchingResult {
  const bip = isBipartite(graph);
  const left = graph.vertices.filter((v) => bip.coloring[v.id] === 0).map((v) => v.id);
  const adj = adjacencyList({ ...graph, directed: false });

  const matchOf = new Map<VertexId, VertexId>();
  const steps: MatchingResult["steps"] = [];
  let stepCount = 0;

  function findAugment(u: VertexId, visited: Set<VertexId>): boolean {
    for (const { to } of adj[u] ?? []) {
      if (visited.has(to)) continue;
      visited.add(to);
      const mate = matchOf.get(to);
      if (!mate || findAugment(mate, visited)) {
        matchOf.set(to, u);
        matchOf.set(u, to);
        return true;
      }
    }
    return false;
  }

  for (const u of left) {
    if (!matchOf.has(u)) {
      const augmented = findAugment(u, new Set());
      if (augmented) {
        const edgeIds = extractMatchingEdgeIds(graph, matchOf);
        steps.push({
          step: stepCount++,
          description: `Found augmenting path from ${u}; matching size is now ${edgeIds.length}.`,
          activeVertices: [u],
          activeEdges: edgeIds,
          state: { matchedEdges: edgeIds },
        });
      }
    }
  }

  const edgeIds = extractMatchingEdgeIds(graph, matchOf);
  const pairs: [VertexId, VertexId][] = [];
  const seen = new Set<VertexId>();
  for (const [a, b] of matchOf.entries()) {
    if (!seen.has(a) && !seen.has(b)) {
      seen.add(a);
      seen.add(b);
      pairs.push([a, b]);
    }
  }
  return { edgeIds, pairs, steps };
}

function extractMatchingEdgeIds(graph: Graph, matchOf: Map<VertexId, VertexId>): string[] {
  const ids: string[] = [];
  for (const e of graph.edges) {
    if (matchOf.get(e.from) === e.to && matchOf.get(e.to) === e.from) {
      ids.push(e.id);
    }
  }
  return ids;
}

export function findHallViolator(
  graph: Graph,
  leftSide: VertexId[]
): { subset: VertexId[]; neighbors: VertexId[] } | null {
  const adj = adjacencyList({ ...graph, directed: false });
  const n = leftSide.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    const subset: VertexId[] = [];
    const nbrs = new Set<VertexId>();
    for (let i = 0; i < n; i++) {
      if ((mask & (1 << i)) !== 0) {
        const u = leftSide[i];
        subset.push(u);
        for (const { to } of adj[u] ?? []) {
          nbrs.add(to);
        }
      }
    }
    if (nbrs.size < subset.length) {
      return { subset, neighbors: [...nbrs] };
    }
  }
  return null;
}

export interface GaleShapleyResult {
  matches: Record<VertexId, VertexId>;
  steps: AlgorithmStep<{
    proposer: VertexId;
    receiver: VertexId;
    accepted: boolean;
    matches: Record<VertexId, VertexId>;
  }>[];
}

export function galeShapley(
  proposers: VertexId[],
  proposerPrefs: Record<VertexId, VertexId[]>,
  receiverPrefs: Record<VertexId, VertexId[]>
): GaleShapleyResult {
  const free = [...proposers];
  const nextIndex: Record<VertexId, number> = {};
  for (const p of proposers) nextIndex[p] = 0;

  const receiverRank: Record<VertexId, Record<VertexId, number>> = {};
  for (const [r, prefs] of Object.entries(receiverPrefs)) {
    receiverRank[r] = {};
    prefs.forEach((p, i) => {
      receiverRank[r][p] = i;
    });
  }

  const engagedTo: Record<VertexId, VertexId> = {};
  const matches: Record<VertexId, VertexId> = {};
  const steps: GaleShapleyResult["steps"] = [];
  let stepCount = 0;

  while (free.length > 0) {
    const p = free.shift()!;
    const prefs = proposerPrefs[p] ?? [];
    if (nextIndex[p] >= prefs.length) continue;
    const r = prefs[nextIndex[p]++];
    const current = engagedTo[r];

    let accepted = false;
    if (!current) {
      engagedTo[r] = p;
      matches[p] = r;
      accepted = true;
    } else if ((receiverRank[r]?.[p] ?? Infinity) < (receiverRank[r]?.[current] ?? Infinity)) {
      delete matches[current];
      free.push(current);
      engagedTo[r] = p;
      matches[p] = r;
      accepted = true;
    } else {
      free.push(p);
    }

    steps.push({
      step: stepCount++,
      description: accepted ? `${p} proposes to ${r} and is accepted.` : `${p} proposes to ${r} and is rejected.`,
      activeVertices: [p, r],
      state: { proposer: p, receiver: r, accepted, matches: { ...matches } },
    });
  }

  return { matches, steps };
}

function isValidCostMatrix(costMatrix: number[][]): boolean {
  const n = costMatrix.length;
  if (n === 0) return true;
  return costMatrix.every(
    (row) =>
      Array.isArray(row) &&
      row.length === n &&
      row.every((value) => typeof value === "number" && Number.isFinite(value))
  );
}

export function hungarianAssignment(costMatrix: number[][]): { assignment: number[]; minCost: number } {
  const n = costMatrix.length;
  if (n === 0) return { assignment: [], minCost: 0 };
  // Ragged/non-finite matrices leave `delta` as Infinity and make the
  // augmenting loop run forever; fail closed instead.
  if (!isValidCostMatrix(costMatrix)) {
    return { assignment: [], minCost: Number.POSITIVE_INFINITY };
  }

  const u = Array<number>(n + 1).fill(0);
  const v = Array<number>(n + 1).fill(0);
  const p = Array<number>(n + 1).fill(0);
  const way = Array<number>(n + 1).fill(0);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = Array<number>(n + 1).fill(Infinity);
    const used = Array<boolean>(n + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (!used[j]) {
          const cur = costMatrix[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) {
            minv[j] = cur;
            way[j] = j0;
          }
          if (minv[j] < delta) {
            delta = minv[j];
            j1 = j;
          }
        }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);

    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  const assignment = Array<number>(n).fill(-1);
  for (let j = 1; j <= n; j++) {
    if (p[j] > 0) assignment[p[j] - 1] = j - 1;
  }
  const minCost = assignment.reduce((acc, col, row) => acc + costMatrix[row][col], 0);
  return { assignment, minCost };
}

export function minVertexCoverBipartite(graph: Graph): VertexId[] {
  const bip = isBipartite(graph);
  if (!bip.bipartite) return [];
  const matching = maxMatching(graph);
  const adj = adjacencyList({ ...graph, directed: false });
  const mate = new Map<VertexId, VertexId>();
  for (const [a, b] of matching.pairs) {
    mate.set(a, b);
    mate.set(b, a);
  }

  const left = graph.vertices.filter((v) => bip.coloring[v.id] === 0).map((v) => v.id);
  const right = graph.vertices.filter((v) => bip.coloring[v.id] === 1).map((v) => v.id);

  // Konig's theorem alternating BFS from unmatched left vertices
  const visitedLeft = new Set<VertexId>();
  const visitedRight = new Set<VertexId>();
  const queue: VertexId[] = [];

  for (const l of left) {
    if (!mate.has(l)) {
      visitedLeft.add(l);
      queue.push(l);
    }
  }

  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const { to } of adj[u] ?? []) {
      if (mate.get(u) !== to && !visitedRight.has(to)) {
        visitedRight.add(to);
        const m = mate.get(to);
        if (m && !visitedLeft.has(m)) {
          visitedLeft.add(m);
          queue.push(m);
        }
      }
    }
  }

  const cover: VertexId[] = [];
  for (const l of left) {
    if (!visitedLeft.has(l)) cover.push(l);
  }
  for (const r of right) {
    if (visitedRight.has(r)) cover.push(r);
  }
  return cover;
}


export interface HungarianTraceStep {
  phase: "initial" | "row-reduce" | "col-reduce" | "assign";
  title: string;
  description: string;
  matrix: number[][];
  selectedCells: [number, number][];
}

export function hungarianWithTrace(costMatrix: number[][]): {
  assignment: number[];
  minCost: number;
  steps: HungarianTraceStep[];
} {
  const n = costMatrix.length;
  if (n > 0 && !isValidCostMatrix(costMatrix)) {
    return { assignment: [], minCost: Number.POSITIVE_INFINITY, steps: [] };
  }
  const result = hungarianAssignment(costMatrix);
  if (n === 0) return { ...result, steps: [] };

  const initial = costMatrix.map((row) => [...row]);
  const rowReduced = initial.map((row) => {
    const minVal = Math.min(...row);
    return row.map((v) => v - minVal);
  });
  const colReduced = rowReduced.map((row) => [...row]);
  for (let c = 0; c < n; c++) {
    let minCol = Infinity;
    for (let r = 0; r < n; r++) minCol = Math.min(minCol, colReduced[r][c]);
    for (let r = 0; r < n; r++) colReduced[r][c] -= minCol;
  }

  const selectedCells: [number, number][] = result.assignment.map((col, row) => [row, col]);

  const steps: HungarianTraceStep[] = [
    {
      phase: "initial",
      title: "Original Cost Matrix",
      description: "Each cell (r, c) shows the cost of assigning worker r to job c.",
      matrix: initial,
      selectedCells: [],
    },
    {
      phase: "row-reduce",
      title: "Row Reduction",
      description: "Subtract each row minimum from its row so every row has at least one zero.",
      matrix: rowReduced,
      selectedCells: [],
    },
    {
      phase: "col-reduce",
      title: "Column Reduction",
      description: "Subtract each column minimum from its column so every column has at least one zero.",
      matrix: colReduced,
      selectedCells: [],
    },
    {
      phase: "assign",
      title: "Optimal Assignment",
      description: `Shaded cells show the minimum-cost assignment (one entry per row and column); total cost ${result.minCost}. Further reductions may be needed before every selected cell is zero.`,
      matrix: colReduced,
      selectedCells,
    },
  ];

  return { ...result, steps };
}
