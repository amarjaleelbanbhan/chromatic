import type { Level } from "../types";
import { e, g, v } from "./helpers";

const bl1Graph = g(
  [
    v("A", 160, 140),
    v("B", 340, 100),
    v("C", 520, 140),
    v("D", 440, 330),
    v("E", 220, 330),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "A"),
    e("e4", "C", "D"),
    e("e5", "D", "E"),
    e("e6", "E", "A"),
  ]
);

const bl2Graph = g(
  [
    v("A", 150, 140),
    v("B", 330, 100),
    v("C", 330, 340),
    v("D", 150, 300),
    v("E", 520, 160),
    v("F", 520, 300),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "A", "C"),
    e("e3", "A", "D"),
    e("e4", "B", "C"),
    e("e5", "B", "D"),
    e("e6", "C", "D"),
    e("e7", "B", "E"),
    e("e8", "C", "F"),
    e("e9", "E", "F"),
  ]
);

const bl3Graph = g(
  [v("A", 160, 150), v("B", 340, 110), v("C", 520, 150), v("D", 440, 330), v("E", 240, 330)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "E"), e("e5", "E", "A")]
);

const bl4Graph = g(
  [
    v("A", 120, 220),
    v("B", 260, 130),
    v("C", 260, 310),
    v("D", 420, 220),
    v("E", 570, 130),
    v("F", 570, 310),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "A", "C"),
    e("e3", "B", "D"),
    e("e4", "C", "D"),
    e("e5", "D", "E"),
    e("e6", "D", "F"),
  ]
);

const bl5Graph = g(
  [
    v("A", 160, 150),
    v("B", 340, 100),
    v("C", 520, 150),
    v("D", 520, 320),
    v("E", 340, 370),
    v("F", 160, 320),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "E"),
    e("e5", "E", "F"),
    e("e6", "F", "A"),
    e("e7", "B", "E"),
    e("e8", "C", "F"),
  ]
);

const bl6Graph = g(
  [v("A", 180, 140), v("B", 460, 140), v("C", 460, 320), v("D", 180, 320), v("E", 320, 230)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "E"),
    e("e3", "E", "A"),
    e("e4", "C", "D"),
    e("e5", "B", "C"),
  ]
);

export const BLACK_LEVELS: Level[] = [
  {
    id: "black-1",
    world: "black",
    order: 1,
    title: "Check vs Find",
    mission: "Verify instantly whether the proposed certificate {A, B, C} is a valid 3-clique.",
    mechanic: "predict",
    graph: bl1Graph,
    params: {
      validationKind: "predict-np-certificate",
      certificate: ["A", "B", "C"],
      certType: "clique",
      boolOptions: ["Valid Certificate", "Invalid Certificate"],
    },
    hints: [
      "Check all three pairs: A-B, B-C, and C-A.",
      "Every pair among {A, B, C} has a direct edge.",
      "Choose Valid Certificate.",
    ],
    referenceSolution: { boolAnswer: true },
    challenge: {
      graph: bl1Graph,
      params: {
        validationKind: "predict-np-certificate",
        certificate: ["A", "C", "D"],
        certType: "clique",
        boolOptions: ["Valid Certificate", "Invalid Certificate"],
      },
      referenceSolution: { boolAnswer: false },
      mission: "Verify instantly whether the proposed certificate in the briefing is a valid 3-clique.",
      hints: [
        "Check all three pairs of the certificate.",
        "One of those pairs has no direct edge.",
        "Choose Invalid Certificate.",
      ],
    },
    par: 1,
    discoveryId: "black-1",
  },
  {
    id: "black-2",
    world: "black",
    order: 2,
    title: "Clique",
    mission: "Select all 4 vertices that form a 4-clique inside this network.",
    mechanic: "pick-edges",
    graph: bl2Graph,
    params: { validationKind: "pick-clique", targetSize: 4 },
    hints: [
      "Every vertex in a 4-clique must have degree at least 3.",
      "E and F only have degree 2, so eliminate them.",
      "Select A, B, C, and D.",
    ],
    referenceSolution: { selectedVertices: ["A", "B", "C", "D"] },
    challenge: {
      graph: bl1Graph,
      params: { validationKind: "pick-clique", targetSize: 3 },
      referenceSolution: { selectedVertices: ["A", "B", "C"] },
      mission: "Select all 3 vertices that form a 3-clique inside this network.",
      hints: [
        "Every pair of the three vertices must be connected.",
        "Look at the triangle A-B-C.",
        "Select A, B, and C.",
      ],
    },
    par: 4,
    discoveryId: "black-2",
  },
  {
    id: "black-3",
    world: "black",
    order: 3,
    title: "Independent Set and Cover",
    mission: "Select a maximum independent set of 2 non-adjacent vertices on C5.",
    mechanic: "pick-edges",
    graph: bl3Graph,
    params: { validationKind: "pick-indep-cover", targetMode: "independent" },
    hints: [
      "Pick any vertex, then skip its two neighbors.",
      "On C5, at most 2 vertices can be mutually non-adjacent.",
      "Select A and C (their complement {B, D, E} is a minimum vertex cover of size 3).",
    ],
    referenceSolution: { selectedVertices: ["A", "C"] },
    challenge: {
      graph: bl3Graph,
      params: { validationKind: "pick-indep-cover", targetMode: "cover" },
      referenceSolution: { selectedVertices: ["B", "D", "E"] },
      mission: "Select a minimum vertex cover: every edge must have at least one selected endpoint, using as few vertices as possible.",
      hints: [
        "A vertex cover is the complement of an independent set.",
        "The maximum independent set on C5 has size 2, so its complement has size 3.",
        "Select B, D, and E.",
      ],
    },
    par: 2,
    discoveryId: "black-3",
  },
  {
    id: "black-4",
    world: "black",
    order: 4,
    title: "Dominating Set",
    mission: "Select a minimum dominating set of size 2 so every vertex is selected or touches a selected vertex.",
    mechanic: "compare",
    graph: bl4Graph,
    params: {
      validationKind: "compare-dominating-set",
      inputLabel: "Minimum dominating set size",
    },
    hints: [
      "Vertex D dominates B, C, D, E, and F (5 of 6 vertices).",
      "Only A remains uncovered by D.",
      "Select A and D for a minimum dominating set of size 2.",
    ],
    referenceSolution: { selectedVertices: ["A", "D"] },
    challenge: {
      graph: bl3Graph,
      params: {
        validationKind: "compare-dominating-set",
        inputLabel: "Minimum dominating set size",
      },
      referenceSolution: { selectedVertices: ["A", "C"] },
      mission: "Select a minimum dominating set of the 5-cycle so every vertex is selected or adjacent to a selected vertex.",
      hints: [
        "A chosen vertex dominates itself and its two neighbours.",
        "On a 5-cycle, two chosen vertices two steps apart cover all five.",
        "Select A and C.",
      ],
    },
    par: 2,
    discoveryId: "black-4",
  },
  {
    id: "black-5",
    world: "black",
    order: 5,
    title: "The Cycle Hunt",
    mission: "Trace a Hamiltonian cycle visiting all 6 vertices once and returning to start.",
    mechanic: "trace",
    graph: bl5Graph,
    params: { validationKind: "trace-hamiltonian", requireCycle: true },
    hints: [
      "Prune chords early if they strand a vertex on the outside.",
      "Follow the outer hexagon around all 6 vertices.",
      "Trace A -> B -> C -> D -> E -> F -> A.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D", "E", "F", "A"] },
    challenge: {
      graph: bl5Graph,
      params: { validationKind: "trace-hamiltonian", requireCycle: true },
      referenceSolution: { sequence: ["A", "F", "C", "D", "E", "B", "A"] },
    },
    par: 7,
    discoveryId: "black-5",
  },
  {
    id: "black-6",
    world: "black",
    order: 6,
    title: "Reduction Boss",
    mission: "Select 3 vertices that form a 3-independent set in the complement graph G-bar (and therefore a 3-clique in G).",
    mechanic: "build",
    graph: bl6Graph,
    params: { validationKind: "build-complement-reduction", targetSize: 3, initialTool: "select" },
    hints: [
      "Switch to Select tool in the tray.",
      "A 3-independent set in G-bar is identical to a triangle (3-clique) in G.",
      "Select A, B, and E.",
    ],
    referenceSolution: { selectedVertices: ["A", "B", "E"] },
    challenge: {
      graph: bl2Graph,
      params: { validationKind: "build-complement-reduction", targetSize: 4, initialTool: "select" },
      referenceSolution: { selectedVertices: ["A", "B", "C", "D"] },
      mission: "Select 4 vertices that form a 4-independent set in the complement graph G-bar (and therefore a 4-clique in G).",
      hints: [
        "Switch to the Select tool in the tray if needed.",
        "A clique in G is an independent set in G-bar.",
        "Select A, B, C, and D.",
      ],
    },
    par: 3,
    discoveryId: "black-6",
  },
];
