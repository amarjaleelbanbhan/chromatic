import type { Level } from "../types";
import { e, g, v } from "./helpers";

const o1Graph = g(
  [v("A", 160, 150), v("B", 340, 120), v("C", 520, 180), v("D", 440, 340), v("E", 220, 330)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "E"),
    e("e5", "E", "A"),
    e("e6", "B", "E"),
  ]
);

const o2Graph = g(
  [
    v("A", 140, 140),
    v("B", 260, 140),
    v("C", 200, 260),
    v("D", 460, 140),
    v("E", 560, 260),
  ],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "D", "E")]
);
const o2Merged = g(o2Graph.vertices, [...o2Graph.edges, e("e4", "B", "D")]);

const o3Graph = g(
  [
    v("A", 130, 230),
    v("B", 280, 120),
    v("C", 280, 340),
    v("D", 450, 120),
    v("E", 450, 230),
    v("F", 580, 340),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "A", "C"),
    e("e3", "B", "D"),
    e("e4", "B", "E"),
    e("e5", "C", "F"),
    e("e6", "E", "F"),
  ]
);

const o5Graph = g(
  [
    v("A", 130, 150),
    v("B", 130, 310),
    v("C", 280, 230),
    v("D", 440, 230),
    v("E", 580, 150),
    v("F", 580, 310),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "A"),
    e("e4", "C", "D"),
    e("e5", "D", "E"),
    e("e6", "E", "F"),
    e("e7", "F", "D"),
  ]
);

const o6Graph = g(
  [
    v("S", 120, 230),
    v("A", 260, 120),
    v("B", 260, 340),
    v("C", 420, 120),
    v("D", 420, 230),
    v("G", 580, 230),
  ],
  [
    e("e1", "S", "A"),
    e("e2", "S", "B"),
    e("e3", "A", "C"),
    e("e4", "C", "G"),
    e("e5", "B", "D"),
    e("e6", "D", "G"),
    e("e7", "S", "D"),
  ]
);

export const ORANGE_LEVELS: Level[] = [
  {
    id: "orange-1",
    world: "orange",
    order: 1,
    title: "Walk, Trail, Path, Cycle",
    mission: "Trace a simple cycle of at least 4 edges that returns to its starting vertex.",
    mechanic: "trace",
    graph: o1Graph,
    params: { validationKind: "trace-walk-path-cycle", traceMode: "cycle", minEdges: 4 },
    hints: [
      "A cycle starts and ends at the same vertex without repeating any intermediate vertex.",
      "Follow the outer loop around the pentagon.",
      "Trace A -> B -> C -> D -> E -> A.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D", "E", "A"] },
    challenge: {
      graph: o1Graph,
      params: { validationKind: "trace-walk-path-cycle", traceMode: "path", minEdges: 4 },
      referenceSolution: { sequence: ["A", "B", "C", "D", "E"] },
      mission: "Trace a simple path of at least 4 edges through the pentagon (no repeated vertex, no return to the start).",
      hints: [
        "A path may not repeat any vertex, so do not return to A.",
        "Start at A and keep stepping to new vertices.",
        "Trace A -> B -> C -> D -> E.",
      ],
    },
    par: 6,
    discoveryId: "orange-1",
  },
  {
    id: "orange-2",
    world: "orange",
    order: 2,
    title: "Islands",
    mission: "Switch to Connect and add one edge so the two islands merge into 1 connected component.",
    mechanic: "select-count",
    graph: o2Graph,
    params: { validationKind: "select-components", targetComponents: 1 },
    hints: [
      "Currently {A, B, C} and {D, E} are two separate components.",
      "Tap the Connect tool in the bottom tray.",
      "Add one edge from B to D (or any vertex in {A,B,C} to {D,E}).",
    ],
    referenceSolution: { graph: o2Merged },
    challenge: {
      graph: g(
        [
          v("A", 120, 150),
          v("B", 220, 150),
          v("C", 360, 150),
          v("D", 460, 150),
          v("E", 290, 320),
          v("F", 410, 320),
        ],
        [e("c1", "A", "B"), e("c2", "C", "D"), e("c3", "E", "F")]
      ),
      params: { validationKind: "select-components", requireCountOnly: true, inputLabel: "Component count" },
      referenceSolution: { numericAnswer: 3 },
      mission: "Count the number of separate connected components in the challenge graph.",
      hints: [
        "Each isolated edge is one component.",
        "A-B, C-D, and E-F form three separate pairs.",
        "The component count is 3.",
      ],
    },
    par: 2,
    discoveryId: "orange-2",
  },
  {
    id: "orange-3",
    world: "orange",
    order: 3,
    title: "Ripples",
    mission: "Explore the graph from A using Breadth-First Search: finish each distance layer before the next.",
    mechanic: "traverse",
    graph: o3Graph,
    params: { validationKind: "traverse-bfs", startVertex: "A" },
    hints: [
      "A is at distance 0. Its direct neighbors B and C are at distance 1.",
      "Visit both B and C before touching D, E, or F.",
      "Valid BFS order: A -> B -> C -> D -> E -> F.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D", "E", "F"] },
    challenge: {
      graph: o3Graph,
      params: { validationKind: "traverse-bfs", startVertex: "F" },
      referenceSolution: { sequence: ["F", "C", "E", "A", "B", "D"] },
      mission: "Explore the graph from F using Breadth-First Search: finish each distance layer before the next.",
      hints: [
        "F is at distance 0; its direct neighbours C and E are at distance 1.",
        "Visit both C and E before A, B, or D.",
        "Valid BFS order: F -> C -> E -> A -> B -> D.",
      ],
    },
    par: 5,
    discoveryId: "orange-3",
  },
  {
    id: "orange-4",
    world: "orange",
    order: 4,
    title: "Deep Dive",
    mission: "Explore from A using Depth-First Search: always dive into an unvisited neighbor of the current top.",
    mechanic: "traverse",
    graph: o3Graph,
    params: { validationKind: "traverse-dfs", startVertex: "A" },
    hints: [
      "After A, pick B or C and follow its unvisited neighbors as far as possible.",
      "Only backtrack when the current vertex has no unvisited neighbors left.",
      "Valid DFS order: A -> B -> D -> E -> F -> C.",
    ],
    referenceSolution: { sequence: ["A", "B", "D", "E", "F", "C"] },
    challenge: {
      graph: o3Graph,
      params: { validationKind: "traverse-dfs", startVertex: "D" },
      referenceSolution: { sequence: ["D", "B", "A", "C", "F", "E"] },
      mission: "Explore from D using Depth-First Search: always dive into an unvisited neighbour of the current top.",
      hints: [
        "After D, pick B or C and follow unvisited neighbours as deep as possible.",
        "Only backtrack when the current vertex has no unvisited neighbours left.",
        "Valid DFS order: D -> B -> A -> C -> F -> E.",
      ],
    },
    par: 5,
    discoveryId: "orange-4",
  },
  {
    id: "orange-5",
    world: "orange",
    order: 5,
    title: "Single Points of Failure",
    mission: "Select the single bridge edge whose removal splits this network into two disconnected pieces.",
    mechanic: "pick-edges",
    graph: o5Graph,
    params: { validationKind: "pick-cut-elements", targetType: "bridge" },
    hints: [
      "Edges inside a triangle always have an alternate route.",
      "Look for the edge connecting the left triangle to the right triangle.",
      "Select edge C-D.",
    ],
    referenceSolution: { selectedEdges: ["e4"] },
    challenge: {
      graph: o5Graph,
      params: { validationKind: "pick-cut-elements", targetType: "articulation" },
      referenceSolution: { selectedVertices: ["C", "D"] },
      mission: "Select the articulation vertices whose removal splits this network into two disconnected pieces.",
      hints: [
        "Articulation points are vertices, not edges.",
        "The two triangles are joined only through C and D.",
        "Select C and D.",
      ],
    },
    par: 1,
    discoveryId: "orange-5",
  },
  {
    id: "orange-6",
    world: "orange",
    order: 6,
    title: "Maze Boss",
    mission: "Compare BFS and DFS from S to G in the Ledger. Choose which guarantees the fewest edges and enter that length.",
    mechanic: "compare",
    graph: o6Graph,
    params: {
      validationKind: "compare-bfs-dfs",
      startVertex: "S",
      goalVertex: "G",
      choices: [
        { id: "bfs", label: "BFS (Queue)" },
        { id: "dfs", label: "DFS (Stack)" },
      ],
      inputLabel: "Fewest edges from S to G",
    },
    hints: [
      "Check S -> D -> G: how many edges does it use?",
      "DFS can dive down S -> A -> C -> G (3 edges), missing the 2-edge route.",
      "Select BFS and enter 2.",
    ],
    referenceSolution: { choiceAnswer: "bfs", numericAnswer: 2 },
    challenge: {
      graph: o6Graph,
      params: {
        validationKind: "compare-bfs-dfs",
        startVertex: "A",
        goalVertex: "B",
        choices: [
          { id: "bfs", label: "BFS (Queue)" },
          { id: "dfs", label: "DFS (Stack)" },
        ],
        inputLabel: "Fewest edges from A to B",
      },
      referenceSolution: { choiceAnswer: "bfs", numericAnswer: 2 },
      mission: "Compare BFS and DFS from A to B in the Ledger. Choose which guarantees the fewest edges and enter that length.",
      hints: [
        "Read the BFS distance from A to B in the Ledger.",
        "DFS can dive away from B and use more edges.",
        "Choose BFS and enter 2.",
      ],
    },
    par: 2,
    discoveryId: "orange-6",
  },
];
