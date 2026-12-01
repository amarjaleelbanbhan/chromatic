import type { Edge, Graph, Vertex, VertexId } from "@/lib/graph";

export function v(id: VertexId, x: number, y: number, label?: string): Vertex {
  return label ? { id, x, y, label } : { id, x, y };
}

export function e(id: string, from: VertexId, to: VertexId, weight?: number, capacity?: number): Edge {
  return {
    id,
    from,
    to,
    ...(weight !== undefined ? { weight } : {}),
    ...(capacity !== undefined ? { capacity } : {}),
  };
}

export function g(vertices: Vertex[], edges: Edge[], directed = false): Graph {
  return { vertices, edges, directed };
}

/** Vertices labelled A, B, C, … placed on a circle. */
export function ring(n: number, radius = 150, cx = 380, cy = 230): Vertex[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return v(
      String.fromCharCode(65 + i),
      Math.round(cx + radius * Math.cos(angle)),
      Math.round(cy + radius * Math.sin(angle))
    );
  });
}

/** A path P_n on n vertices. */
export function pathGraph(n: number): Graph {
  const vertices = Array.from({ length: n }, (_, i) =>
    v(String.fromCharCode(65 + i), 80 + (600 / Math.max(1, n - 1)) * i, 230)
  );
  const edges = Array.from({ length: Math.max(0, n - 1) }, (_, i) =>
    e(`p${i + 1}`, vertices[i].id, vertices[i + 1].id)
  );
  return g(vertices, edges);
}

/** A cycle C_n on n vertices. */
export function cycleGraph(n: number): Graph {
  const vertices = ring(n);
  const edges = vertices.map((vertex, i) =>
    e(`c${i + 1}`, vertex.id, vertices[(i + 1) % n].id)
  );
  return g(vertices, edges);
}

/** A complete graph K_n. */
export function completeGraph(n: number): Graph {
  const vertices = ring(n, n <= 4 ? 120 : 160);
  const edges: Edge[] = [];
  let counter = 1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      edges.push(e(`k${counter++}`, vertices[i].id, vertices[j].id));
    }
  }
  return g(vertices, edges);
}

/** A complete bipartite graph K_{a,b}. */
export function completeBipartite(a: number, b: number): Graph {
  const vertices: Vertex[] = [];
  for (let i = 0; i < a; i++) {
    vertices.push(
      v(`L${i + 1}`, 180, 70 + (320 / Math.max(1, a - 1)) * (a === 1 ? 0.5 : i))
    );
  }
  for (let i = 0; i < b; i++) {
    vertices.push(
      v(`R${i + 1}`, 560, 70 + (320 / Math.max(1, b - 1)) * (b === 1 ? 0.5 : i))
    );
  }
  const edges: Edge[] = [];
  let counter = 1;
  for (let i = 0; i < a; i++) {
    for (let j = 0; j < b; j++) {
      edges.push(e(`b${counter++}`, `L${i + 1}`, `R${j + 1}`));
    }
  }
  return g(vertices, edges);
}

/** The Petersen graph (non-Hamiltonian counterexample, 3-vertex-connected). */
export function petersenGraph(): Graph {
  const vertices: Vertex[] = [];
  for (let i = 0; i < 5; i++) {
    const outer = -Math.PI / 2 + (2 * Math.PI * i) / 5;
    const inner = -Math.PI / 2 + (2 * Math.PI * i) / 5;
    vertices.push(v(`O${i}`, Math.round(380 + 170 * Math.cos(outer)), Math.round(230 + 170 * Math.sin(outer))));
    vertices.push(v(`I${i}`, Math.round(380 + 90 * Math.cos(inner)), Math.round(230 + 90 * Math.sin(inner))));
  }
  const edges: Edge[] = [];
  for (let i = 0; i < 5; i++) {
    edges.push(e(`o${i}`, `O${i}`, `O${(i + 1) % 5}`));
    edges.push(e(`i${i}`, `I${i}`, `I${(i + 2) % 5}`));
    edges.push(e(`s${i}`, `O${i}`, `I${i}`));
  }
  return g(vertices, edges);
}

/** The 3-dimensional cube Q_3 (bipartite and Hamiltonian). */
export function cubeGraph(): Graph {
  const vertices: Vertex[] = [];
  const coords: Record<string, [number, number]> = {
    "000": [250, 120],
    "001": [500, 120],
    "010": [250, 340],
    "011": [500, 340],
    "100": [320, 210],
    "101": [570, 210],
    "110": [320, 430],
    "111": [570, 430],
  };
  for (const [id, [x, y]] of Object.entries(coords)) vertices.push(v(id, x, y));
  const edges: Edge[] = [];
  const keys = Object.keys(coords);
  let counter = 1;
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i];
      const b = keys[j];
      let diff = 0;
      for (let k = 0; k < 3; k++) if (a[k] !== b[k]) diff++;
      if (diff === 1) edges.push(e(`q${counter++}`, a, b));
    }
  }
  return g(vertices, edges);
}

/** A wheel W_n: cycle C_n plus a hub joined to every cycle vertex. */
export function wheelGraph(n: number): Graph {
  const rim = ring(n, 160);
  const hub = v("H", 380, 230);
  const edges = rim.map((vertex, i) => e(`w${i + 1}`, vertex.id, rim[(i + 1) % n].id));
  rim.forEach((vertex, i) => edges.push(e(`s${i + 1}`, "H", vertex.id)));
  return g([...rim, hub], edges);
}

/** Two triangles sharing one vertex (cut vertex; not Hamiltonian). */
export function bowtieGraph(): Graph {
  return g(
    [
      v("A", 200, 120),
      v("B", 360, 230),
      v("C", 200, 340),
      v("D", 560, 120),
      v("E", 700, 230),
      v("F", 560, 340),
    ],
    [
      e("e1", "A", "B"),
      e("e2", "B", "C"),
      e("e3", "C", "A"),
      e("e4", "B", "D"),
      e("e5", "D", "E"),
      e("e6", "E", "F"),
      e("e7", "F", "D"),
    ]
  );
}

/** K_{2,3}, the classic Hall violator graph (two left vertices, three right). */
export function hallExample(): Graph {
  return g(
    [
      v("L1", 180, 130),
      v("L2", 180, 330),
      v("R1", 560, 80),
      v("R2", 560, 230),
      v("R3", 560, 380),
    ],
    [
      e("h1", "L1", "R1"),
      e("h2", "L1", "R2"),
      e("h3", "L2", "R1"),
      e("h4", "L2", "R2"),
      e("h5", "L2", "R3"),
    ]
  );
}

/** A labelled multigraph with a loop and two parallel edges. */
export function multigraphExample(): Graph {
  return g(
    [
      v("A", 140, 230),
      v("B", 340, 120),
      v("C", 540, 230),
      v("D", 340, 360),
    ],
    [
      e("m1", "A", "B"),
      e("m2", "A", "B"),
      e("m3", "B", "C"),
      e("m4", "C", "D"),
      e("m5", "D", "A"),
      e("m6", "C", "C"),
    ]
  );
}

/** A directed graph used across chapter 7 examples. */
export function digraphExample(): Graph {
  return g(
    [
      v("A", 160, 150),
      v("B", 380, 100),
      v("C", 600, 180),
      v("D", 500, 360),
      v("E", 220, 340),
    ],
    [
      e("d1", "A", "B"),
      e("d2", "B", "C"),
      e("d3", "C", "D"),
      e("d4", "D", "E"),
      e("d5", "E", "A"),
      e("d6", "A", "C"),
    ],
    true
  );
}

/** A 4-vertex tournament: transitive orientation of K4. */
export function transitiveTournament(): Graph {
  const vertices = ring(4, 150);
  const edges: Edge[] = [];
  let counter = 1;
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      edges.push(e(`t${counter++}`, vertices[i].id, vertices[j].id));
    }
  }
  return g(vertices, edges, true);
}

/** A strongly connected 5-vertex tournament (regular: every out-degree 2). */
export function strongTournament(): Graph {
  const vertices = ring(5, 155);
  const edges: Edge[] = [];
  let counter = 1;
  for (let i = 0; i < 5; i++) {
    for (let d = 1; d <= 2; d++) {
      edges.push(e(`s${counter++}`, vertices[i].id, vertices[(i + d) % 5].id));
    }
  }
  return g(vertices, edges, true);
}

/** A graph with a bridge (used for Hamiltonian necessary conditions). */
export function bridgeGraph(): Graph {
  return g(
    [
      v("A", 150, 150),
      v("B", 330, 150),
      v("C", 510, 150),
      v("D", 300, 330),
      v("E", 480, 330),
    ],
    [
      e("b1", "A", "B"),
      e("b2", "B", "A"),
      e("b3", "B", "C"),
      e("b4", "C", "D"),
      e("b5", "D", "E"),
    ]
  );
}

/** Collection of named sample graphs for the Graph Laboratory. */
export const GRAPH_SAMPLES: { id: string; name: string; graph: Graph }[] = [
  { id: "cycle5", name: "Cycle C5", graph: cycleGraph(5) },
  { id: "k4", name: "Complete K4", graph: completeGraph(4) },
  { id: "k33", name: "Complete bipartite K3,3", graph: completeBipartite(3, 3) },
  { id: "petersen", name: "Petersen graph", graph: petersenGraph() },
  { id: "cube", name: "Cube Q3", graph: cubeGraph() },
  { id: "wheel6", name: "Wheel W6", graph: wheelGraph(6) },
  { id: "petersen-labelled", name: "Hall violator K2,3", graph: hallExample() },
  { id: "multigraph", name: "Multigraph with loop", graph: multigraphExample() },
  { id: "digraph", name: "Digraph example", graph: digraphExample() },
  { id: "tournament", name: "Regular tournament", graph: strongTournament() },
];
