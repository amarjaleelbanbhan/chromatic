import {
  adjacencyList,
  aStar,
  areIsomorphic,
  bellmanFord,
  bfs,
  buildDualGraph,
  complement,
  connectedComponents,
  countEdgeCrossings,
  countFaces,
  countSpanningTrees,
  criticalPathDAG,
  degree,
  dfs,
  dijkstra,
  edmondsKarp,
  eulerCondition,
  exactChromaticNumber,
  findArticulationPoints,
  findBridges,
  findHallViolator,
  floydWarshall,
  galeShapley,
  greedyColoring,
  hamiltonianCycle,
  hamiltonianPath,
  hasDirectedCycle,
  hasForbiddenSubdivision,
  hungarianAssignment,
  inDegree,
  isBipartite,
  isProperColoring,
  isProperEdgeColoring,
  isTree,
  kruskal,
  maxClique,
  maxIndependentSet,
  maxMatching,
  minDominatingSet,
  minVertexCover,
  minVertexCoverBipartite,
  outDegree,
  prim,
  pruferEncode,
  routeInspectionCost,
  stronglyConnectedComponentsKosaraju,
  topologicalSortKahn,
  tspBruteForce,
  tspNearestNeighbor,
  validateFlow,
  verifyClique,
  verifyDominatingSet,
  verifyIndependentSet,
  verifyVertexCover,
  type Graph,
  type VertexId,
} from "@/lib/graph";
import type { LevelVariant, MechanicId, ValidationResult } from "./types";

export interface StudentSubmission {
  graph?: Graph;
  selectedVertices?: VertexId[];
  selectedEdges?: string[];
  sequence?: VertexId[];
  assignments?: Record<string, number>;
  numericAnswer?: number;
  choiceAnswer?: string;
  boolAnswer?: boolean;
  matrixAnswer?: number[][];
}

function fail(message: string, highlightVertices?: VertexId[], highlightEdges?: string[]): ValidationResult {
  return { valid: false, message, highlightVertices, highlightEdges };
}

function pass(message: string, highlightVertices?: VertexId[], highlightEdges?: string[]): ValidationResult {
  return { valid: true, message, highlightVertices, highlightEdges };
}

const GRAPH_EDITABLE_KINDS = new Set([
  "build-basic",
  "build-regular",
  "build-tree",
  "build-from-representation",
  "build-chinese-postman",
  "build-dual",
  "embed-planar",
]);

export function validateLevelAnswer(
  mechanic: MechanicId,
  variant: LevelVariant,
  submission: StudentSubmission
): ValidationResult {
  const params = variant.params;
  const kind = String(params.validationKind ?? mechanic);
  // Only mechanics that intentionally edit the drawing may submit a different
  // graph. Without this gate a crafted/edited graph could change the expected
  // answer of read-only counting levels.
  const editable =
    GRAPH_EDITABLE_KINDS.has(kind) ||
    (kind === "select-components" && !params.requireCountOnly);
  const g = editable ? submission.graph ?? variant.graph : variant.graph;

  switch (kind) {
    case "build-basic": {
      const targetV = Number(params.targetVertices ?? g.vertices.length);
      const targetE = Number(params.targetEdges ?? 0);
      const requireConnected = Boolean(params.requireConnected ?? false);
      if (g.vertices.length !== targetV) {
        return fail(`You currently have ${g.vertices.length} vertices; the mission requires ${targetV}.`);
      }
      if (g.edges.length !== targetE) {
        return fail(`You currently have ${g.edges.length} edges; the mission requires ${targetE}.`);
      }
      if (requireConnected && connectedComponents(g).length !== 1) {
        return fail(`The graph has ${connectedComponents(g).length} disconnected islands; connect all vertices.`);
      }
      return pass(`Built a graph with ${targetV} vertices and ${targetE} edges.`);
    }

    case "build-regular": {
      const k = Number(params.regularDegree ?? 3);
      const targetV = Number(params.targetVertices ?? g.vertices.length);
      const allowImpossible = Boolean(params.expectImpossible ?? false);
      if (allowImpossible) {
        if (submission.boolAnswer === false) {
          const product = k * targetV;
          return pass(`Correct: ${targetV} vertices of degree ${k} need ${product} endpoints, which is odd.`);
        }
        return fail(`Try making every vertex degree ${k} on ${targetV} vertices, or declare it impossible.`);
      }
      if (g.vertices.length !== targetV) {
        return fail(`Need ${targetV} vertices, found ${g.vertices.length}.`);
      }
      for (const v of g.vertices) {
        const d = degree(g, v.id);
        if (d !== k) {
          return fail(`Vertex ${v.label ?? v.id} has degree ${d}, but every vertex must have degree ${k}.`, [v.id]);
        }
      }
      return pass(`Every vertex has degree ${k} (${g.edges.length} edges total).`);
    }

    case "build-from-representation": {
      const expected = params.targetGraph as Graph;
      const iso = areIsomorphic(g, expected);
      if (!iso.isomorphic) {
        return fail(
          `Your graph has ${g.edges.length} edges (expected ${expected.edges.length}) and does not match the given representation.`
        );
      }
      // Verify exact edge match by vertex IDs
      const norm = (graph: Graph) =>
        graph.edges
          .map((e) => (graph.directed ? `${e.from}->${e.to}` : [e.from, e.to].sort().join("-")))
          .sort()
          .join(",");
      if (norm(g) !== norm(expected)) {
        return fail("Edges do not match the exact vertex labels in the given matrix or list.");
      }
      return pass("Your drawing matches the representation exactly.");
    }

    case "select-degree-sum": {
      const expectedTotal = g.vertices.reduce((acc, v) => acc + degree(g, v.id), 0);
      const expectedOdd = g.vertices.filter((v) => degree(g, v.id) % 2 === 1).length;
      if (submission.numericAnswer !== expectedTotal) {
        return fail(
          `You entered ${submission.numericAnswer ?? "nothing"}; sum every vertex degree (each of the ${g.edges.length} edges adds 2).`
        );
      }
      return pass(`Total degree is ${expectedTotal} = 2 x ${g.edges.length}, with ${expectedOdd} odd-degree vertices.`);
    }

    case "select-directed-balance": {
      const totalIn = g.vertices.reduce((acc, v) => acc + inDegree(g, v.id), 0);
      const totalOut = g.vertices.reduce((acc, v) => acc + outDegree(g, v.id), 0);
      if (submission.numericAnswer !== totalIn || totalIn !== totalOut) {
        return fail(
          `You entered ${submission.numericAnswer ?? "nothing"}; count every arrow's tail (out) and head (in) across all ${g.edges.length} arrows.`
        );
      }
      return pass(`Total in-degree (${totalIn}) equals total out-degree (${totalOut}) equals ${g.edges.length} edges.`);
    }

    case "embed-isomorphism": {
      const partner = params.partnerGraph as Graph;
      const actual = areIsomorphic(variant.graph, partner).isomorphic;
      if (submission.boolAnswer === undefined) {
        return fail("Drag vertices to compare structure, then choose Isomorphic or Not Isomorphic.");
      }
      if (submission.boolAnswer !== actual) {
        return fail(
          "Compare both structures again: check degree sequences, then whether the high-degree vertices are adjacent in each graph."
        );
      }
      return pass(
        actual
          ? "Confirmed isomorphic: an exact edge-preserving relabeling exists."
          : "Confirmed non-isomorphic: no relabeling preserves all edges."
      );
    }

    case "trace-walk-path-cycle": {
      const mode = String(params.traceMode ?? "path") as "walk" | "trail" | "path" | "cycle";
      const seq = submission.sequence ?? [];
      const minLen = Number(params.minEdges ?? 3);
      if (seq.length - 1 < minLen) {
        return fail(`Trace at least ${minLen} edges (currently ${Math.max(0, seq.length - 1)}).`);
      }
      const adj = adjacencyList(g);
      const usedEdges = new Set<string>();
      for (let i = 0; i < seq.length - 1; i++) {
        const u = seq[i];
        const v = seq[i + 1];
        const candidates = (adj[u] ?? []).filter((item) => item.to === v);
        // For trails/cycles prefer an unused parallel edge instead of always
        // matching the first (possibly already-used) arc.
        const match =
          mode === "walk"
            ? candidates[0]
            : candidates.find((item) => !usedEdges.has(item.edge.id));
        if (!match) {
          return fail(`There is no ${mode === "walk" ? "" : "unused "}edge from ${u} to ${v}.`, [u, v]);
        }
        if (mode !== "walk" && usedEdges.has(match.edge.id)) {
          return fail(`Edge ${u}-${v} was already used; a ${mode} cannot repeat edges.`, [u, v], [match.edge.id]);
        }
        usedEdges.add(match.edge.id);
      }
      if (mode === "path") {
        const unique = new Set(seq);
        if (unique.size !== seq.length) {
          return fail("A path cannot repeat any vertex.");
        }
      }
      if (mode === "cycle") {
        if (seq[0] !== seq[seq.length - 1]) {
          return fail(`A cycle must return to its start vertex ${seq[0]}.`);
        }
        const inner = seq.slice(0, -1);
        if (new Set(inner).size !== inner.length) {
          return fail("A simple cycle cannot repeat intermediate vertices.");
        }
      }
      return pass(`Valid ${mode} of length ${seq.length - 1}: ${seq.join(" -> ")}.`);
    }

    case "select-components": {
      const comps = connectedComponents(g);
      const targetComps = Number(params.targetComponents ?? 1);
      if (params.requireCountOnly) {
        if (submission.numericAnswer !== comps.length) {
          return fail(`Count every separate island of mutually reachable vertices (you entered ${submission.numericAnswer ?? "none"}).`);
        }
        return pass(`Found all ${comps.length} connected components.`);
      }
      if (comps.length !== targetComps) {
        return fail(`The graph currently has ${comps.length} connected components; reduce it to ${targetComps}.`);
      }
      return pass(`Merged into ${comps.length} connected component(s).`);
    }

    case "traverse-bfs": {
      const start = String(params.startVertex);
      const seq = submission.sequence ?? [];
      const expected = bfs(g, start);
      if (seq.length !== expected.order.length) {
        return fail(`Visited ${seq.length} of ${expected.order.length} reachable vertices.`);
      }
      // Verify BFS layer monotonicity
      for (let i = 0; i < seq.length; i++) {
        const v = seq[i];
        if (expected.distances[v] === undefined) {
          return fail(`Vertex ${v} is not reachable from ${start}.`, [v]);
        }
        if (i > 0 && expected.distances[v] < expected.distances[seq[i - 1]]) {
          return fail(
            `Vertex ${v} is at distance ${expected.distances[v]}, but you already visited distance ${expected.distances[seq[i - 1]]}. BFS finishes each layer before the next.`,
            [v]
          );
        }
      }
      if (new Set(seq).size !== seq.length) {
        return fail("Each vertex should be visited exactly once.");
      }
      return pass(`Valid BFS layer order from ${start}: ${seq.join(" -> ")}.`);
    }

    case "traverse-dfs": {
      const start = String(params.startVertex);
      const seq = submission.sequence ?? [];
      const expected = dfs(g, start);
      if (seq.length !== expected.order.length) {
        return fail(`Visited ${seq.length} of ${expected.order.length} reachable vertices.`);
      }
      if (seq[0] !== start) {
        return fail(`DFS must begin at ${start}.`, [start]);
      }
      if (new Set(seq).size !== seq.length) {
        return fail("Each vertex should be discovered once.");
      }
      // Verify valid DFS stack order
      const adj = adjacencyList(g);
      const visited = new Set<VertexId>([start]);
      const stack: VertexId[] = [start];
      for (let i = 1; i < seq.length; i++) {
        const next = seq[i];
        while (
          stack.length > 0 &&
          !(adj[stack[stack.length - 1]] ?? []).some((n) => !visited.has(n.to))
        ) {
          stack.pop();
        }
        const top = stack[stack.length - 1];
        const canStep = (adj[top] ?? []).some((n) => n.to === next);
        if (!canStep) {
          return fail(
            `Vertex ${next} is not an unvisited neighbor of stack top ${top}; DFS must go deeper before backtracking.`,
            [next]
          );
        }
        visited.add(next);
        stack.push(next);
      }
      return pass(`Valid DFS discovery order from ${start}: ${seq.join(" -> ")}.`);
    }

    case "pick-cut-elements": {
      const bridges = findBridges(g);
      const aps = findArticulationPoints(g);
      const pickedEdges = [...new Set(submission.selectedEdges ?? [])];
      const pickedVerts = [...new Set(submission.selectedVertices ?? [])];
      if (params.targetType === "bridge") {
        const ok =
          pickedEdges.length > 0 &&
          pickedEdges.length === bridges.length &&
          pickedEdges.every((id) => bridges.includes(id));
        if (!ok) {
          return fail(
            `Select all ${bridges.length} bridge edge(s) whose removal splits the graph into more components.`,
            undefined,
            pickedEdges
          );
        }
        return pass(`Identified all ${bridges.length} bridge(s).`, undefined, bridges);
      }
      const ok =
        pickedVerts.length > 0 &&
        pickedVerts.length === aps.length &&
        pickedVerts.every((id) => aps.includes(id));
      if (!ok) {
        return fail(`Select all ${aps.length} articulation point(s) whose removal disconnects the network.`, pickedVerts);
      }
      return pass(`Identified all ${aps.length} articulation point(s).`, aps);
    }

    case "compare-bfs-dfs": {
      const start = String(params.startVertex);
      const goal = String(params.goalVertex);
      const bfsRes = bfs(g, start);
      const expectedDist = bfsRes.distances[goal];
      if (submission.choiceAnswer !== "bfs") {
        return fail("Compare the two path lengths in the Ledger: which traversal guarantees the fewest edges?");
      }
      if (submission.numericAnswer !== undefined && submission.numericAnswer !== expectedDist) {
        return fail(`BFS reaches ${goal} in ${expectedDist} edge(s), not ${submission.numericAnswer}.`);
      }
      return pass(`BFS guarantees the shortest ${expectedDist}-edge path to ${goal}.`);
    }

    case "build-tree": {
      const baseIds = new Set(variant.graph.vertices.map((v) => v.id));
      if (
        g.vertices.length !== variant.graph.vertices.length ||
        !g.vertices.every((v) => baseIds.has(v.id))
      ) {
        return fail(
          `Keep all ${variant.graph.vertices.length} original vertices; a spanning tree uses that vertex set.`
        );
      }
      if (!isTree(g)) {
        const comps = connectedComponents(g).length;
        if (comps > 1) {
          return fail(`Graph has ${comps} components; a tree must connect all ${g.vertices.length} vertices.`);
        }
        return fail(
          `Graph has ${g.edges.length} edges on ${g.vertices.length} vertices, creating a cycle. A tree needs exactly ${g.vertices.length - 1} edges.`
        );
      }
      return pass(`Valid tree: connected and acyclic with ${g.edges.length} = ${g.vertices.length} - 1 edges.`);
    }

    case "pick-spanning-tree": {
      const picked = new Set(submission.selectedEdges ?? []);
      const sub: Graph = {
        vertices: g.vertices,
        edges: g.edges.filter((e) => picked.has(e.id)),
        directed: false,
      };
      if (!isTree(sub)) {
        return fail(
          `Selected ${sub.edges.length} edge(s); a spanning tree needs ${g.vertices.length - 1} edges connecting all vertices with no cycles.`
        );
      }
      if (params.requireCount) {
        const total = countSpanningTrees(g);
        if (submission.numericAnswer !== total) {
          return fail(`Spanning tree is valid, but the total count of spanning trees for this graph is not ${submission.numericAnswer ?? "empty"}.`);
        }
        return pass(`Valid spanning tree, and confirmed ${total} total spanning trees.`);
      }
      return pass(`Valid spanning tree with ${sub.edges.length} edges.`);
    }

    case "pick-mst": {
      const picked = new Set(submission.selectedEdges ?? []);
      const sub: Graph = {
        vertices: g.vertices,
        edges: g.edges.filter((e) => picked.has(e.id)),
        directed: false,
      };
      if (!isTree(sub)) {
        return fail("Your chosen edges do not form a spanning tree (either disconnected or contains a cycle).");
      }
      const chosenWeight = sub.edges.reduce((sum, e) => sum + (e.weight ?? 1), 0);
      const optimal = kruskal(g).totalWeight;
      if (chosenWeight > optimal) {
        return fail(`Your spanning tree costs ${chosenWeight}, but a cheaper spanning tree of cost ${optimal} exists.`);
      }
      return pass(`Minimum spanning tree found with optimal total cost ${optimal}.`);
    }

    case "traverse-prim": {
      const start = String(params.startVertex);
      const seq = submission.sequence ?? [];
      const expected = prim(g, start);
      if (seq.length !== g.vertices.length) {
        return fail(`Grown to ${seq.length} of ${g.vertices.length} vertices.`);
      }
      if (seq[0] !== start) {
        return fail(`Prim's tree must start from ${start}.`);
      }
      // Verify each added vertex used a minimum-weight crossing edge
      const inTree = new Set<VertexId>([start]);
      let total = 0;
      for (let i = 1; i < seq.length; i++) {
        const next = seq[i];
        const crossing = g.edges.filter(
          (e) => (inTree.has(e.from) && !inTree.has(e.to)) || (inTree.has(e.to) && !inTree.has(e.from))
        );
        const minW = Math.min(...crossing.map((e) => e.weight ?? 1));
        const edgeToNext = crossing.find(
          (e) => ((e.from === next && inTree.has(e.to)) || (e.to === next && inTree.has(e.from))) && (e.weight ?? 1) === minW
        );
        if (!edgeToNext) {
          return fail(`Adding ${next} does not use a minimum-weight crossing edge (minimum available is ${minW}).`, [next]);
        }
        inTree.add(next);
        total += minW;
      }
      if (total !== expected.totalWeight) {
        return fail(`Tree weight ${total} does not match optimal ${expected.totalWeight}.`);
      }
      return pass(`Prim's tree built from ${start} with minimum weight ${total}.`);
    }

    case "assign-prufer": {
      if (!isTree(g)) {
        return fail("A Prufer sequence encodes a tree; this graph is not a tree.");
      }
      const expected = pruferEncode(g);
      const seq = submission.sequence ?? [];
      if (seq.length !== expected.length || seq.some((id, idx) => id !== expected[idx])) {
        return fail(`Expected Prufer sequence of length ${expected.length}; remove the smallest-labeled leaf each step.`);
      }
      return pass(`Exact Prufer sequence: [${expected.join(", ")}].`);
    }

    case "pick-shortest-path": {
      const start = String(params.startVertex);
      const goal = String(params.goalVertex);
      const picked = new Set(submission.selectedEdges ?? []);
      const subEdges = g.edges.filter((e) => picked.has(e.id));
      if (g.edges.some((e) => (e.weight ?? 1) < 0)) {
        return fail("This level requires non-negative edge weights.");
      }
      const optimal = dijkstra(g, start).distances[goal];
      // Verify subEdges forms a path from start to goal
      const subGraph: Graph = { vertices: g.vertices, edges: subEdges, directed: g.directed };
      const check = dijkstra(subGraph, start).distances[goal];
      if (!Number.isFinite(check)) {
        return fail(`Selected edges do not connect ${start} to ${goal}.`);
      }
      const totalSelected = subEdges.reduce((s, e) => s + (e.weight ?? 1), 0);
      // Equality (not just <=) rejects extra zero-weight/duplicate selections.
      if (totalSelected !== optimal) {
        return fail(`Your selected route costs ${totalSelected}, but the cheapest path costs ${optimal}.`);
      }
      return pass(`Found optimal shortest path from ${start} to ${goal} with cost ${optimal}.`);
    }

    case "traverse-dijkstra": {
      const start = String(params.startVertex);
      const seq = submission.sequence ?? [];
      const expected = dijkstra(g, start);
      if (seq.length !== expected.order.length) {
        return fail(`Settled ${seq.length} of ${expected.order.length} reachable vertices.`);
      }
      if (new Set(seq).size !== seq.length) {
        return fail("Settle every reachable vertex exactly once.");
      }
      if (seq[0] !== start) {
        return fail(`Dijkstra must settle the start vertex ${start} first.`, [start]);
      }
      for (const v of seq) {
        if (expected.distances[v] === undefined) {
          return fail(`Vertex ${v} is not reachable from ${start}.`, [v]);
        }
      }
      for (let i = 0; i < seq.length; i++) {
        if (i > 0 && expected.distances[seq[i]] < expected.distances[seq[i - 1]]) {
          return fail(
            `Vertex ${seq[i]} has distance ${expected.distances[seq[i]]}, smaller than previously settled ${seq[i - 1]} (${expected.distances[seq[i - 1]]}).`,
            [seq[i]]
          );
        }
      }
      return pass(`Settled all vertices in non-decreasing distance order from ${start}.`);
    }

    case "predict-dijkstra-negative": {
      const start = String(params.startVertex);
      const goal = String(params.goalVertex);
      const bf = bellmanFord(g, start);
      const trueDist = bf.distances[goal];
      if (submission.numericAnswer !== trueDist) {
        return fail(`The true shortest path to ${goal} uses the negative edge; check total cost carefully.`);
      }
      return pass(`True shortest distance to ${goal} is ${trueDist}, beating Dijkstra's greedy first settle.`);
    }

    case "traverse-bellman-ford": {
      const start = String(params.startVertex);
      const bf = bellmanFord(g, start);
      if (params.expectNegativeCycle) {
        if (submission.boolAnswer !== bf.hasNegativeCycle) {
          return fail(
            bf.hasNegativeCycle
              ? "Round |V| still relaxes an edge, proving a reachable negative cycle exists."
              : "Distances stabilized by round |V|-1, so no negative cycle is reachable."
          );
        }
        return pass(bf.hasNegativeCycle ? "Negative cycle detected on round |V|." : "Confirmed no negative cycle.");
      }
      const goal = String(params.goalVertex);
      if (submission.numericAnswer !== bf.distances[goal]) {
        return fail(`After full edge relaxations, distance to ${goal} is not ${submission.numericAnswer ?? "empty"}.`);
      }
      return pass(`Bellman-Ford converged with distance ${bf.distances[goal]} to ${goal}.`);
    }

    case "assign-floyd-warshall": {
      const fw = floydWarshall(g);
      const targetI = Number(params.queryFromIndex ?? 0);
      const targetJ = Number(params.queryToIndex ?? fw.order.length - 1);
      if (
        !Number.isInteger(targetI) ||
        !Number.isInteger(targetJ) ||
        targetI < 0 ||
        targetJ < 0 ||
        targetI >= fw.order.length ||
        targetJ >= fw.order.length
      ) {
        return fail("The configured matrix query is outside this graph.");
      }
      const expected = fw.matrix[targetI]?.[targetJ];
      if (!Number.isFinite(expected)) {
        return fail(`No ${fw.order[targetI]} -> ${fw.order[targetJ]} path exists in this graph.`);
      }
      if (submission.numericAnswer !== expected) {
        return fail(
          `Check intermediate vertices between ${fw.order[targetI]} and ${fw.order[targetJ]}; ${submission.numericAnswer ?? "empty"} is not optimal.`
        );
      }
      return pass(`All-pairs table entry d(${fw.order[targetI]}, ${fw.order[targetJ]}) = ${expected}.`);
    }

    case "compare-astar": {
      const start = String(params.startVertex);
      const goal = String(params.goalVertex);
      const vMap = new Map(g.vertices.map((v) => [v.id, v]));
      if (!vMap.has(start) || !vMap.has(goal)) {
        return fail("The configured start or goal vertex is not part of this graph.");
      }
      if (g.edges.some((e) => (e.weight ?? 1) < 0)) {
        return fail("A* comparison requires non-negative edge weights.");
      }
      const euclid = (u: VertexId, t: VertexId) => {
        const a = vMap.get(u)!;
        const b = vMap.get(t)!;
        return Math.hypot(a.x - b.x, a.y - b.y) / 100;
      };
      const astarRes = aStar(g, start, goal, euclid);
      const dijkRes = dijkstra(g, start);
      if (submission.choiceAnswer !== "astar") {
        return fail(
          "Compare the explored counts and path costs in the Ledger, then choose the algorithm that explores fewer vertices while still optimal."
        );
      }
      return pass(`A* found optimal cost ${astarRes.cost} exploring ${astarRes.explored.length} vertices vs ${dijkRes.order.length} for Dijkstra.`);
    }

    case "assign-flow": {
      const source = String(params.source);
      const sink = String(params.sink);
      const flows = submission.assignments ?? {};
      const check = validateFlow(g, source, sink, flows);
      if (!check.valid) {
        return fail(check.reason ?? "Invalid flow assignment.");
      }
      const optimal = edmondsKarp(g, source, sink).maxFlow;
      if (check.totalFlow < optimal) {
        return fail(`Valid flow of ${check.totalFlow}, but you can push up to ${optimal} from ${source} to ${sink}.`);
      }
      return pass(`Achieved maximum flow of ${optimal} while respecting all capacities and conservation.`);
    }

    case "pick-min-cut": {
      const source = String(params.source);
      const sink = String(params.sink);
      if (!g.directed) {
        return fail("Minimum cut requires a directed flow network.");
      }
      if (!g.vertices.some((v) => v.id === source) || !g.vertices.some((v) => v.id === sink)) {
        return fail("The configured source or sink is not part of this network.");
      }
      if (
        g.edges.some((e) => {
          const cap = e.capacity ?? e.weight ?? 1;
          return !Number.isFinite(cap) || cap < 0;
        })
      ) {
        return fail("All capacities must be finite and non-negative.");
      }
      if (bfs(g, source).distances[sink] === undefined) {
        return fail(`Sink ${sink} is already disconnected from ${source}; reset the level.`);
      }
      const picked = new Set(submission.selectedEdges ?? []);
      const remaining: Graph = {
        vertices: g.vertices,
        edges: g.edges.filter((e) => !picked.has(e.id)),
        directed: g.directed,
      };
      const stillReachable = bfs(remaining, source).distances[sink] !== undefined;
      if (stillReachable) {
        return fail(`Sink ${sink} is still reachable from ${source}; your edges do not form an s-t cut.`);
      }
      const cutCap = g.edges
        .filter((e) => picked.has(e.id))
        .reduce((s, e) => s + (e.capacity ?? e.weight ?? 1), 0);
      const optimal = edmondsKarp(g, source, sink).maxFlow;
      if (cutCap !== optimal) {
        return fail(`Your cut capacity is ${cutCap}, but a minimum cut of capacity ${optimal} exists.`);
      }
      return pass(`Minimum s-t cut found with capacity ${optimal}, matching max flow.`);
    }

    case "predict-maxflow-mincut": {
      const source = String(params.source);
      const sink = String(params.sink);
      const optimal = edmondsKarp(g, source, sink).maxFlow;
      if (submission.numericAnswer !== optimal) {
        return fail(`Check the tightest bottleneck separating ${source} from ${sink}; ${submission.numericAnswer ?? "empty"} is not equal to max flow.`);
      }
      return pass(`Max flow and minimum cut capacity are both ${optimal}.`);
    }

    case "assign-bipartite": {
      const bip = isBipartite(g);
      if (params.expectNonBipartite) {
        if (bip.bipartite) {
          return fail("This graph is bipartite: a proper 2-coloring exists.");
        }
        if (submission.boolAnswer === false) {
          return pass(`Correct: odd cycle (${bip.oddCycle?.join("-") ?? "present"}) prevents 2-coloring.`);
        }
        return fail("Look for an odd-length cycle that forces two neighbors to share a group, then mark Not Bipartite.");
      }
      const coloring = submission.assignments ?? {};
      const usedColors = new Set(Object.values(coloring));
      if (usedColors.size > 2) {
        return fail(`Used ${usedColors.size} groups; a bipartite split allows at most 2.`);
      }
      const res = isProperColoring(g, coloring);
      if (!res.valid) {
        return fail("Two adjacent vertices share the same group.", undefined, res.conflicts);
      }
      return pass("Valid 2-coloring confirms the graph is bipartite.");
    }

    case "pick-max-matching": {
      const picked = g.edges.filter((e) => (submission.selectedEdges ?? []).includes(e.id));
      const seen = new Set<VertexId>();
      for (const e of picked) {
        if (seen.has(e.from) || seen.has(e.to)) {
          return fail(`Vertices cannot belong to two matched edges (conflict on ${e.from}-${e.to}).`, [e.from, e.to], [e.id]);
        }
        seen.add(e.from);
        seen.add(e.to);
      }
      const optimal = maxMatching(g).edgeIds.length;
      if (picked.length < optimal) {
        return fail(`Your matching has size ${picked.length}; an augmenting path can improve it to size ${optimal}.`);
      }
      return pass(`Maximum matching of size ${optimal} found.`);
    }

    case "pick-hall-violator": {
      const left = (params.leftVertices as VertexId[]) ?? [];
      const chosen = submission.selectedVertices ?? [];
      if (chosen.length === 0) {
        return fail("Select a subset S of left-side vertices whose combined neighbors |N(S)| < |S|.");
      }
      if (new Set(chosen).size !== chosen.length) {
        return fail("Select each left-side vertex at most once.");
      }
      if (chosen.some((v) => !left.includes(v))) {
        return fail("Choose vertices only from the left side.");
      }
      const adj = adjacencyList({ ...g, directed: false });
      const nbrs = new Set<VertexId>();
      for (const u of chosen) {
        for (const { to } of adj[u] ?? []) nbrs.add(to);
      }
      if (nbrs.size >= chosen.length) {
        const violator = findHallViolator(g, left);
        return fail(
          `Your subset of size ${chosen.length} has ${nbrs.size} neighbors (|N(S)| >= |S|). Look for a tighter bottleneck${violator ? ` of size ${violator.subset.length}` : ""}.`
        );
      }
      return pass(`Hall violator found: |S| = ${chosen.length} > |N(S)| = ${nbrs.size}.`);
    }

    case "traverse-gale-shapley": {
      const proposers = params.proposers as VertexId[];
      const proposerPrefs = params.proposerPrefs as Record<VertexId, VertexId[]>;
      const receiverPrefs = params.receiverPrefs as Record<VertexId, VertexId[]>;
      const expected = galeShapley(proposers, proposerPrefs, receiverPrefs).matches;
      const expectedStr = proposers.map((p) => `${p}-${expected[p]}`).join(",");
      if (submission.choiceAnswer !== expectedStr) {
        return fail("Check the preference lists for a blocking pair where two unmatched people prefer each other.");
      }
      return pass(`Stable matching verified with zero blocking pairs: ${expectedStr}.`);
    }

    case "assign-hungarian-konig": {
      const costMatrix = params.costMatrix as number[][] | undefined;
      if (costMatrix) {
        const { minCost } = hungarianAssignment(costMatrix);
        if (submission.numericAnswer !== minCost) {
          return fail(`Minimum assignment cost is not ${submission.numericAnswer ?? "empty"}; check alternative pairings.`);
        }
        return pass(`Minimum-cost assignment verified at total cost ${minCost}.`);
      }
      const cover = minVertexCoverBipartite(g);
      const match = maxMatching(g);
      if (submission.numericAnswer !== cover.length || cover.length !== match.edgeIds.length) {
        return fail(`By Konig's theorem, minimum vertex cover equals maximum matching size (${match.edgeIds.length}).`);
      }
      return pass(`Confirmed Konig equality: max matching = min vertex cover = ${cover.length}.`);
    }

    case "assign-vertex-coloring": {
      const coloring = submission.assignments ?? {};
      const res = isProperColoring(g, coloring);
      if (!res.valid) {
        return fail(
          res.conflicts.length > 0
            ? "Adjacent vertices share the same color."
            : "Color every vertex before checking.",
          undefined,
          res.conflicts
        );
      }
      const colorsUsed = new Set(Object.values(coloring)).size;
      const requireOptimal = Boolean(params.requireChromaticNumber ?? false);
      const chi = exactChromaticNumber(g).chromaticNumber;
      const maxAllowed = params.maxColors ? Number(params.maxColors) : chi;
      if (requireOptimal && colorsUsed > chi) {
        return fail(`Proper coloring with ${colorsUsed} colors, but this graph can be colored with ${chi}.`);
      }
      if (!requireOptimal && colorsUsed > maxAllowed) {
        return fail(`Used ${colorsUsed} colors; limit is ${maxAllowed}.`);
      }
      return pass(`Proper coloring achieved with ${colorsUsed} color(s) (chi = ${chi}).`);
    }

    case "compare-greedy-coloring": {
      const goodOrder = params.goodOrder as VertexId[];
      const badOrder = params.badOrder as VertexId[];
      const goodRes = greedyColoring(g, goodOrder);
      const badRes = greedyColoring(g, badOrder);
      if (submission.choiceAnswer !== "good") {
        return fail(
          "Compare both orders in the Ledger: one of them makes greedy reuse colors instead of opening a new one."
        );
      }
      return pass(`Order A uses ${goodRes.colorsUsed} colors vs ${badRes.colorsUsed} for Order B.`);
    }

    case "predict-chromatic": {
      const chi = exactChromaticNumber(g).chromaticNumber;
      if (submission.numericAnswer !== chi) {
        return fail(`Check maximum degree and whether the graph is a clique or odd cycle (Brooks' theorem).`);
      }
      return pass(`Chromatic number confirmed: chi(G) = ${chi}.`);
    }

    case "assign-edge-coloring": {
      const edgeColors = submission.assignments ?? {};
      const res = isProperEdgeColoring(g, edgeColors);
      if (!res.valid) {
        return fail(
          res.conflictingVertices.length > 0
            ? `Two edges of the same color meet at vertex ${res.conflictingVertices[0]}.`
            : "Color every edge before checking.",
          res.conflictingVertices
        );
      }
      const used = new Set(Object.values(edgeColors)).size;
      const maxColors = Number(params.maxColors ?? 4);
      if (used > maxColors) {
        return fail(`Used ${used} edge colors; Vizing's bound here allows at most ${maxColors}.`);
      }
      return pass(`Valid proper edge coloring using ${used} colors.`);
    }

    case "trace-euler": {
      const cond = eulerCondition(g);
      if (params.expectImpossible) {
        if (submission.boolAnswer === false) {
          return pass(`Impossible: ${cond.oddVertices.length} vertices have odd degree (${cond.oddVertices.join(", ")}).`);
        }
        return fail("Try crossing every bridge once, or declare it impossible once you see why.");
      }
      const seq = submission.sequence ?? [];
      if (seq.length !== g.edges.length + 1) {
        return fail(`Your tour used ${Math.max(0, seq.length - 1)} edges; must use all ${g.edges.length} edges once.`);
      }
      const adj = adjacencyList(g);
      const used = new Set<string>();
      for (let i = 0; i < seq.length - 1; i++) {
        const match = (adj[seq[i]] ?? []).find((item) => item.to === seq[i + 1] && !used.has(item.edge.id));
        if (!match) {
          return fail(`No unused edge from ${seq[i]} to ${seq[i + 1]}.`, [seq[i], seq[i + 1]]);
        }
        used.add(match.edge.id);
      }
      if (params.requireCircuit && seq[0] !== seq[seq.length - 1]) {
        return fail(`An Euler circuit must return to its start vertex ${seq[0]}.`);
      }
      return pass(`Valid Euler ${params.requireCircuit ? "circuit" : "trail"} covering all ${g.edges.length} edges.`);
    }

    case "predict-euler": {
      const cond = eulerCondition(g);
      const expected = cond.hasCircuit ? "circuit" : cond.hasPath ? "path" : "neither";
      if (submission.choiceAnswer !== expected) {
        return fail(`Count the odd-degree vertices (${cond.oddVertices.length}): 0 gives a circuit, 2 gives a path, more gives neither.`);
      }
      return pass(`Confirmed: ${cond.oddVertices.length} odd-degree vertices -> ${expected}.`);
    }

    case "trace-hamiltonian": {
      const requireCycle = Boolean(params.requireCycle ?? true);
      const seq = submission.sequence ?? [];
      const expectedLen = requireCycle ? g.vertices.length + 1 : g.vertices.length;
      if (seq.length !== expectedLen) {
        return fail(`Visit every vertex once (${g.vertices.length} vertices${requireCycle ? " and return to start" : ""}).`);
      }
      const inner = requireCycle ? seq.slice(0, -1) : seq;
      if (new Set(inner).size !== g.vertices.length) {
        return fail("A Hamiltonian route must visit each vertex exactly once without repeats.");
      }
      if (requireCycle && seq[0] !== seq[seq.length - 1]) {
        return fail(`Return to the starting vertex ${seq[0]} to close the cycle.`);
      }
      const adj = adjacencyList(g);
      for (let i = 0; i < seq.length - 1; i++) {
        if (!(adj[seq[i]] ?? []).some((n) => n.to === seq[i + 1])) {
          return fail(`No edge between ${seq[i]} and ${seq[i + 1]}.`, [seq[i], seq[i + 1]]);
        }
      }
      // Verify existence via library
      const exists = requireCycle ? hamiltonianCycle(g) : hamiltonianPath(g);
      if (!exists) return fail("No Hamiltonian route exists.");
      return pass(`Valid Hamiltonian ${requireCycle ? "cycle" : "path"}: ${seq.join(" -> ")}.`);
    }

    case "compare-tsp": {
      const start = String(params.startVertex ?? g.vertices[0]?.id);
      const opt = tspBruteForce(g, start);
      const nn = tspNearestNeighbor(g, start);
      if (!opt || !nn) return fail("Graph has no valid TSP tour.");
      if (submission.numericAnswer !== opt.cost) {
        return fail(
          `Nearest neighbor gives cost ${nn.cost}, but the optimal tour is cheaper. Find the optimal tour cost.`
        );
      }
      return pass(`Optimal TSP tour costs ${opt.cost}, beating nearest neighbor's ${nn.cost}.`);
    }

    case "build-chinese-postman": {
      const base = variant.graph;
      if (
        g.vertices.length !== base.vertices.length ||
        !base.vertices.every((v) => g.vertices.some((x) => x.id === v.id))
      ) {
        return fail("Keep every original vertex; only duplicate edges to fix odd degrees.");
      }
      for (const original of base.edges) {
        const current = g.edges.find((e) => e.id === original.id);
        if (
          !current ||
          current.from !== original.from ||
          current.to !== original.to ||
          (current.weight ?? 1) !== (original.weight ?? 1)
        ) {
          return fail("Do not remove or change the original edges; only add duplicated edges.");
        }
      }
      const info = routeInspectionCost(variant.graph);
      const baseIds = new Set(base.edges.map((e) => e.id));
      const addedEdges = g.edges.filter((e) => !baseIds.has(e.id));
      const cond = eulerCondition(g);
      if (!cond.hasCircuit) {
        return fail(`Graph still has ${cond.oddVertices.length} odd-degree vertices (${cond.oddVertices.join(", ")}); duplicate edges to make every degree even.`);
      }
      const extraCost = addedEdges.reduce((s, e) => s + (e.weight ?? 1), 0);
      if (extraCost > info.extraWeight) {
        return fail(`Added weight is ${extraCost}, but you can fix all odd degrees with only ${info.extraWeight} extra cost.`);
      }
      return pass(`Optimal route inspection complete: total cost ${info.totalCost} (+${info.extraWeight} duplicated).`);
    }

    case "select-directed-cycle": {
      const cyc = hasDirectedCycle(g);
      const picked = new Set(submission.selectedVertices ?? []);
      if (!cyc.hasCycle || !cyc.cycle) {
        if (submission.boolAnswer === false) return pass("Confirmed: graph is a DAG with no directed cycles.");
        return fail("This graph has no directed cycle; mark it as a DAG.");
      }
      const cycleVerts = new Set(cyc.cycle);
      const exact =
        picked.size === cycleVerts.size && [...cycleVerts].every((v) => picked.has(v));
      if (!exact) {
        return fail(`Select every vertex on the directed cycle (${cycleVerts.size} vertices form the deadlock).`);
      }
      return pass(`Found the directed cycle: ${cyc.cycle.join(" -> ")}.`);
    }

    case "order-topological": {
      const seq = submission.sequence ?? [];
      if (seq.length !== g.vertices.length || new Set(seq).size !== g.vertices.length) {
        return fail(`Place all ${g.vertices.length} vertices in order.`);
      }
      const vertexIds = new Set(g.vertices.map((v) => v.id));
      if (!seq.every((id) => vertexIds.has(id))) {
        return fail("Every placed item must be a vertex from this graph.");
      }
      const pos = new Map(seq.map((id, i) => [id, i]));
      for (const e of g.edges) {
        if ((pos.get(e.from) ?? 0) >= (pos.get(e.to) ?? 0)) {
          return fail(`Arrow ${e.from} -> ${e.to} points backward: ${e.from} must appear before ${e.to}.`, [e.from, e.to], [e.id]);
        }
      }
      if (!topologicalSortKahn(g).order) return fail("Graph contains a cycle and has no topological order.");
      return pass(`Valid topological order: ${seq.join(" -> ")}.`);
    }

    case "select-scc": {
      const sccs = stronglyConnectedComponentsKosaraju(g).components;
      if (submission.numericAnswer !== sccs.length) {
        return fail(`Count the maximal mutually reachable teams (Kosaraju finds ${sccs.length} SCCs; you entered ${submission.numericAnswer ?? "none"}).`);
      }
      return pass(`Confirmed ${sccs.length} strongly connected components.`);
    }

    case "assign-critical-path": {
      const cp = criticalPathDAG(g);
      if (!cp) return fail("Graph is not a DAG.");
      if (submission.numericAnswer !== cp.duration) {
        return fail(`Follow the longest weighted dependency chain from start to finish; ${submission.numericAnswer ?? "empty"} is not the minimum project time.`);
      }
      return pass(`Critical path ${cp.path.join(" -> ")} sets the minimum project duration to ${cp.duration}.`);
    }

    case "embed-planar": {
      const crossings = countEdgeCrossings(g);
      if (params.expectNonPlanar) {
        const sub = hasForbiddenSubdivision(g);
        if (submission.boolAnswer === false) {
          return pass(`Confirmed non-planar: contains a ${sub.type ?? "forbidden"} obstruction.`);
        }
        return fail(`Still ${crossings.count} crossing(s). Check E <= 3V - 6 (or 2V - 4 if triangle-free) or declare it non-planar.`);
      }
      if (crossings.count > 0) {
        return fail(`Still ${crossings.count} edge crossing(s). Drag vertices until no edges cross.`, undefined, crossings.pairs.flat());
      }
      return pass("Zero edge crossings: planar embedding achieved.");
    }

    case "select-euler-faces": {
      const f = countFaces(g);
      if (f < 0) {
        return fail("The drawing still has crossing edges; untangle it before counting faces.");
      }
      if (submission.numericAnswer !== f) {
        return fail(`Remember to count the unbounded outer face as well as every enclosed region (V - E + F = 2).`);
      }
      return pass(`Confirmed ${f} faces: ${g.vertices.length} - ${g.edges.length} + ${f} = 2.`);
    }

    case "select-forbidden-subdivision": {
      const sub = hasForbiddenSubdivision(g);
      if (submission.choiceAnswer !== sub.type) {
        return fail("Suppress degree-2 vertices mentally: does the core match K5 (5 vertices of degree 4) or K3,3 (6 vertices of degree 3)?");
      }
      return pass(`Identified forbidden ${sub.type} subdivision (Kuratowski's theorem).`);
    }

    case "build-dual": {
      const primal = (params.primalGraph as Graph | undefined) ?? variant.graph;
      const dual = buildDualGraph(primal);
      const iso = areIsomorphic(g, dual);
      if (!iso.isomorphic) {
        return fail(`The dual has ${dual.vertices.length} vertices (one per face) and ${dual.edges.length} edges (one per shared border).`);
      }
      return pass(`Dual graph verified: ${dual.vertices.length} face-vertices and ${dual.edges.length} border-edges.`);
    }

    case "predict-np-certificate": {
      const cert = params.certificate as VertexId[];
      const mode = String(params.certType ?? "clique");
      const isValid =
        mode === "clique"
          ? verifyClique(g, cert)
          : mode === "independent"
            ? verifyIndependentSet(g, cert)
            : verifyVertexCover(g, cert);
      if (submission.boolAnswer !== isValid) {
        return fail(`Test the certificate against every edge, then decide.`);
      }
      return pass(
        isValid
          ? `Certificate {${cert.join(", ")}} verified in polynomial time.`
          : `Certificate {${cert.join(", ")}} rejected immediately by the verifier.`
      );
    }

    case "pick-clique": {
      const k = Number(params.targetSize ?? maxClique(g).length);
      const chosen = [...new Set(submission.selectedVertices ?? [])];
      if (chosen.length < k) {
        return fail(`Select ${k} mutually adjacent vertices (currently ${chosen.length}).`);
      }
      if (!verifyClique(g, chosen)) {
        return fail("At least one pair of your selected vertices is not connected by an edge.", chosen);
      }
      return pass(`Verified ${chosen.length}-clique: {${chosen.join(", ")}}.`);
    }

    case "pick-indep-cover": {
      const mode = String(params.targetMode ?? "independent");
      const chosen = [...new Set(submission.selectedVertices ?? [])];
      if (mode === "independent") {
        const best = maxIndependentSet(g).length;
        if (!verifyIndependentSet(g, chosen)) {
          return fail("Two selected vertices share an edge, breaking independence.", chosen);
        }
        if (chosen.length < best) {
          return fail(`Valid independent set of size ${chosen.length}, but size ${best} is possible.`);
        }
        return pass(`Maximum independent set of size ${best} found; its complement is a minimum vertex cover of size ${g.vertices.length - best}.`);
      }
      const bestCover = minVertexCover(g).length;
      if (!verifyVertexCover(g, chosen)) {
        return fail("At least one edge has neither endpoint in your vertex cover.", chosen);
      }
      if (chosen.length > bestCover) {
        return fail(`Valid vertex cover of size ${chosen.length}, but size ${bestCover} is optimal.`);
      }
      return pass(`Minimum vertex cover of size ${bestCover} verified.`);
    }

    case "compare-dominating-set": {
      const opt = minDominatingSet(g);
      const chosen = [...new Set(submission.selectedVertices ?? [])];
      if (chosen.length > 0) {
        if (!verifyDominatingSet(g, chosen)) {
          return fail("At least one vertex is neither chosen nor adjacent to a chosen vertex.", chosen);
        }
        if (chosen.length > opt.length) {
          return fail(`Valid dominating set of size ${chosen.length}, but a smaller dominating set of size ${opt.length} exists.`);
        }
        return pass(`Minimum dominating set of size ${opt.length} found: {${chosen.join(", ")}}.`);
      }
      if (submission.numericAnswer !== opt.length) {
        return fail(`Greedy picks a central hub first, missing the true minimum of size ${opt.length}.`);
      }
      return pass(`True minimum dominating set has size ${opt.length}.`);
    }

    case "build-complement-reduction": {
      const comp = complement(variant.graph);
      const k = Number(params.targetSize ?? maxClique(variant.graph).length);
      const chosen = [...new Set(submission.selectedVertices ?? [])];
      if (chosen.length < k) {
        return fail(`Select ${k} vertices that form an independent set in the complement graph.`);
      }
      if (!verifyIndependentSet(comp, chosen)) {
        return fail("In the complement graph, two of your chosen vertices are connected (meaning they lacked an edge in G).", chosen);
      }
      return pass(`Verified reduction: {${chosen.join(", ")}} is a ${k}-independent set in G-bar and a ${k}-clique in G.`);
    }

    default:
      return fail(`Unknown validation rule: ${kind}.`);
  }
}
