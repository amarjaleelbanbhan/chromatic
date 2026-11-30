import {
  aStar,
  bellmanFord,
  bfs,
  dfs,
  dijkstra,
  edmondsKarp,
  eulerCondition,
  floydWarshall,
  greedyColoring,
  hamiltonianCycle,
  hierholzer,
  isBipartite,
  kruskal,
  maxMatching,
  prim,
  stronglyConnectedComponentsKosaraju,
  topologicalSortKahn,
  type AlgorithmStep,
  type Graph,
  type VertexId,
} from "@/lib/graph";

export type LabAlgorithmId =
  | "bfs"
  | "dfs"
  | "dijkstra"
  | "bellman-ford"
  | "floyd-warshall"
  | "astar"
  | "prim"
  | "kruskal"
  | "topo-kahn"
  | "scc-kosaraju"
  | "edmonds-karp"
  | "max-matching"
  | "greedy-coloring"
  | "hierholzer"
  | "hamiltonian";

export interface LabAlgorithmMeta {
  id: LabAlgorithmId;
  name: string;
  category: string;
  timeComplexity: string;
  spaceComplexity: string;
  assumptions: string;
  requiresDirected?: boolean;
  requiresUndirected?: boolean;
}

export const LAB_ALGORITHMS: LabAlgorithmMeta[] = [
  {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    category: "Traversal",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Adjacency list representation; finds fewest-edge paths on unweighted graphs.",
  },
  {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    category: "Traversal",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Stack depth up to |V|; discovers tree and back edges.",
  },
  {
    id: "dijkstra",
    name: "Dijkstra's Shortest Path",
    category: "Shortest Paths",
    timeComplexity: "O((|V| + |E|) log |V|) with binary heap",
    spaceComplexity: "O(|V|)",
    assumptions: "Requires all edge weights w(e) >= 0.",
  },
  {
    id: "bellman-ford",
    name: "Bellman-Ford",
    category: "Shortest Paths",
    timeComplexity: "O(|V| * |E|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Handles negative edge weights and detects reachable negative cycles on pass |V|.",
  },
  {
    id: "floyd-warshall",
    name: "Floyd-Warshall All-Pairs",
    category: "Shortest Paths",
    timeComplexity: "O(|V|^3)",
    spaceComplexity: "O(|V|^2)",
    assumptions: "Assumes no negative-weight cycles; dynamic programming over intermediate vertices.",
  },
  {
    id: "astar",
    name: "A* Search (Euclidean)",
    category: "Shortest Paths",
    timeComplexity: "O(|E| log |V|) worst case; pruned by heuristic",
    spaceComplexity: "O(|V|)",
    assumptions: "Optimal when heuristic h(v) is admissible (never overestimates remaining cost).",
  },
  {
    id: "prim",
    name: "Prim's MST",
    category: "Spanning Trees",
    timeComplexity: "O(|E| log |V|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Connected undirected weighted graph.",
    requiresUndirected: true,
  },
  {
    id: "kruskal",
    name: "Kruskal's MST",
    category: "Spanning Trees",
    timeComplexity: "O(|E| log |E|)",
    spaceComplexity: "O(|V| + |E|)",
    assumptions: "Undirected weighted graph with Union-Find cycle rejection.",
    requiresUndirected: true,
  },
  {
    id: "topo-kahn",
    name: "Kahn's Topological Sort",
    category: "Directed",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Directed Acyclic Graph (DAG); fails cleanly if a directed cycle exists.",
    requiresDirected: true,
  },
  {
    id: "scc-kosaraju",
    name: "Kosaraju's Strongly Connected Components",
    category: "Directed",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V| + |E|)",
    assumptions: "Two DFS passes (original and reversed graph) on a directed graph.",
    requiresDirected: true,
  },
  {
    id: "edmonds-karp",
    name: "Edmonds-Karp Max Flow",
    category: "Network Flow",
    timeComplexity: "O(|V| * |E|^2)",
    spaceComplexity: "O(|V| + |E|)",
    assumptions: "Directed network with non-negative capacities and distinct source/sink.",
    requiresDirected: true,
  },
  {
    id: "max-matching",
    name: "Bipartite Max Matching",
    category: "Matching",
    timeComplexity: "O(|V| * |E|) via augmenting paths",
    spaceComplexity: "O(|V| + |E|)",
    assumptions: "Undirected bipartite graph (no odd cycles).",
    requiresUndirected: true,
  },
  {
    id: "greedy-coloring",
    name: "Greedy Vertex Coloring",
    category: "Coloring",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V|)",
    assumptions: "Heuristic bounded by Delta(G) + 1 colors; result depends on vertex ordering.",
  },
  {
    id: "hierholzer",
    name: "Hierholzer's Euler Circuit",
    category: "Circuits",
    timeComplexity: "O(|V| + |E|)",
    spaceComplexity: "O(|V| + |E|)",
    assumptions: "Requires Eulerian degree conditions (all even in undirected, in = out in directed).",
  },
  {
    id: "hamiltonian",
    name: "Hamiltonian Cycle Backtracking",
    category: "Hard Problems",
    timeComplexity: "O(|V|!) worst-case exponential",
    spaceComplexity: "O(|V|)",
    assumptions: "Exact backtracking search for small graphs (NP-complete decision problem).",
  },
];

export interface LabExecutionResult {
  algorithm: LabAlgorithmMeta;
  summary: string;
  valid: boolean;
  steps: AlgorithmStep<Record<string, unknown>>[];
}

export function runLabAlgorithm(
  algoId: LabAlgorithmId,
  graph: Graph,
  startId?: VertexId,
  goalId?: VertexId
): LabExecutionResult {
  const meta = LAB_ALGORITHMS.find((a) => a.id === algoId) ?? LAB_ALGORITHMS[0];
  if (graph.vertices.length === 0) {
    return { algorithm: meta, summary: "Add at least one vertex to run this algorithm.", valid: false, steps: [] };
  }
  // Respect the declared preconditions instead of silently reinterpreting the
  // graph (e.g. SCC on an undirected sample used to report 5 components).
  if (meta.requiresDirected && !graph.directed) {
    return {
      algorithm: meta,
      summary: `${meta.name} requires a directed graph.`,
      valid: false,
      steps: [],
    };
  }
  if (meta.requiresUndirected && graph.directed) {
    return {
      algorithm: meta,
      summary: `${meta.name} requires an undirected graph.`,
      valid: false,
      steps: [],
    };
  }

  const start = startId && graph.vertices.some((v) => v.id === startId) ? startId : graph.vertices[0].id;
  const goal =
    goalId && graph.vertices.some((v) => v.id === goalId)
      ? goalId
      : graph.vertices[graph.vertices.length - 1].id;

  switch (algoId) {
    case "bfs": {
      const r = bfs(graph, start);
      return {
        algorithm: meta,
        valid: true,
        summary: `Visited ${r.order.length} vertex(es) from ${start}: ${r.order.join(" -> ")}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "dfs": {
      const r = dfs(graph, start);
      return {
        algorithm: meta,
        valid: true,
        summary: `Discovered ${r.order.length} vertex(es) from ${start}: ${r.order.join(" -> ")}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "dijkstra": {
      const hasNeg = graph.edges.some((e) => (e.weight ?? 1) < 0);
      if (hasNeg) {
        return {
          algorithm: meta,
          valid: false,
          summary: "Graph contains a negative edge weight; Dijkstra requires w(e) >= 0. Switch to Bellman-Ford.",
          steps: [],
        };
      }
      const r = dijkstra(graph, start);
      const distGoal = Number.isFinite(r.distances[goal]) ? r.distances[goal] : "unreachable";
      return {
        algorithm: meta,
        valid: true,
        summary: `Settled ${r.order.length} vertices from ${start}; distance to ${goal} = ${distGoal}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "bellman-ford": {
      const r = bellmanFord(graph, start);
      return {
        algorithm: meta,
        valid: true,
        summary: r.hasNegativeCycle
          ? `Negative-weight cycle detected reachable from ${start}.`
          : `Converged from ${start}; distance to ${goal} = ${Number.isFinite(r.distances[goal]) ? r.distances[goal] : "unreachable"}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "floyd-warshall": {
      const r = floydWarshall(graph);
      const i = r.order.indexOf(start);
      const j = r.order.indexOf(goal);
      const d = i >= 0 && j >= 0 && Number.isFinite(r.matrix[i][j]) ? r.matrix[i][j] : "unreachable";
      return {
        algorithm: meta,
        valid: true,
        summary: `Computed all-pairs distances across ${r.order.length} vertices; d(${start}, ${goal}) = ${d}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "astar": {
      if (graph.edges.some((e) => (e.weight ?? 1) < 0)) {
        return {
          algorithm: meta,
          valid: false,
          summary: "A* requires non-negative edge weights. Switch to Bellman-Ford or Dijkstra-style analysis.",
          steps: [],
        };
      }
      const vMap = new Map(graph.vertices.map((v) => [v.id, v]));
      const h = (u: VertexId, t: VertexId) => {
        const a = vMap.get(u);
        const b = vMap.get(t);
        return a && b ? Math.hypot(a.x - b.x, a.y - b.y) / 100 : 0;
      };
      const r = aStar(graph, start, goal, h);
      return {
        algorithm: meta,
        valid: r.path.length > 0,
        summary:
          r.path.length > 0
            ? `Expanded ${r.explored.length} vertices; path ${r.path.join(" -> ")} (cost ${r.cost}).`
            : `No path found from ${start} to ${goal}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "prim": {
      const r = prim({ ...graph, directed: false }, start);
      return {
        algorithm: meta,
        valid: true,
        summary: `Grew tree from ${start} with ${r.edgeIds.length} edges (total weight ${r.totalWeight}).`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "kruskal": {
      const r = kruskal({ ...graph, directed: false });
      return {
        algorithm: meta,
        valid: true,
        summary: `Selected ${r.edgeIds.length} forest/MST edges (total weight ${r.totalWeight}).`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "topo-kahn": {
      if (!graph.directed) {
        return {
          algorithm: meta,
          valid: false,
          summary: "Topological sort requires a directed graph.",
          steps: [],
        };
      }
      const r = topologicalSortKahn(graph);
      return {
        algorithm: meta,
        valid: Boolean(r.order),
        summary: r.order
          ? `Topological order: ${r.order.join(" -> ")}.`
          : "Directed cycle detected: no topological ordering exists.",
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "scc-kosaraju": {
      const r = stronglyConnectedComponentsKosaraju(graph);
      return {
        algorithm: meta,
        valid: true,
        summary: `Found ${r.components.length} strongly connected component(s).`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "edmonds-karp": {
      if (!graph.directed) {
        return {
          algorithm: meta,
          valid: false,
          summary: "Edmonds-Karp max flow requires a directed network.",
          steps: [],
        };
      }
      if (start === goal) {
        return { algorithm: meta, valid: false, summary: "Source and sink must be distinct.", steps: [] };
      }
      const r = edmondsKarp(graph, start, goal);
      return {
        algorithm: meta,
        valid: true,
        summary: `Max flow from ${start} to ${goal} is ${r.maxFlow} (${r.steps.length} augmentation(s); min cut uses ${r.minCutEdgeIds.length} edge(s)).`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "max-matching": {
      const bip = isBipartite(graph);
      if (!bip.bipartite) {
        return {
          algorithm: meta,
          valid: false,
          summary: `Graph is not bipartite (odd cycle: ${bip.oddCycle?.join("-") ?? "present"}).`,
          steps: [],
        };
      }
      const r = maxMatching(graph);
      return {
        algorithm: meta,
        valid: true,
        summary: `Maximum bipartite matching size is ${r.edgeIds.length}.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "greedy-coloring": {
      const r = greedyColoring(graph);
      return {
        algorithm: meta,
        valid: true,
        summary: `Greedy coloring used ${r.colorsUsed} color(s).`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "hierholzer": {
      const cond = eulerCondition(graph);
      if (!cond.hasPath) {
        return {
          algorithm: meta,
          valid: false,
          summary: `No Euler trail/circuit exists (${cond.oddVertices.length} imbalanced/odd vertices: ${cond.oddVertices.join(", ") || "disconnected"}).`,
          steps: [],
        };
      }
      const r = hierholzer(graph, start);
      if (r.path.length - 1 !== graph.edges.length) {
        return {
          algorithm: meta,
          valid: false,
          summary: `Selected start ${start} does not cover all ${graph.edges.length} edges; pick a vertex in the Eulerian component.`,
          steps: r.steps,
        };
      }
      return {
        algorithm: meta,
        valid: true,
        summary: `Constructed Euler ${cond.hasCircuit ? "circuit" : "trail"} of ${r.path.length - 1} edges.`,
        steps: r.steps as AlgorithmStep<Record<string, unknown>>[],
      };
    }
    case "hamiltonian": {
      const cyc = hamiltonianCycle(graph);
      if (!cyc) {
        return {
          algorithm: meta,
          valid: false,
          summary: "Backtracking search confirmed no Hamiltonian cycle exists on this graph.",
          steps: [],
        };
      }
      const steps: AlgorithmStep<Record<string, unknown>>[] = cyc.map((vid, idx) => ({
        step: idx,
        description:
          idx === 0
            ? `Start Hamiltonian cycle at ${vid}.`
            : idx === cyc.length - 1
              ? `Close cycle back at ${vid}.`
              : `Visit vertex ${vid} (${idx + 1} of ${graph.vertices.length}).`,
        activeVertices: cyc.slice(0, idx + 1),
        state: { path: cyc.slice(0, idx + 1) },
      }));
      return {
        algorithm: meta,
        valid: true,
        summary: `Found Hamiltonian cycle: ${cyc.join(" -> ")}.`,
        steps,
      };
    }
  }
}
