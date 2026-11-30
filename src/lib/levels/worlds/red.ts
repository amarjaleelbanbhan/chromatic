import type { Level } from "../types";
import { e, g, v } from "./helpers";

const red1Graph = g([v("A", 180, 140), v("B", 380, 140), v("C", 280, 310), v("D", 520, 260)], []);
const red1Solution = g(red1Graph.vertices, [
  e("e1", "A", "B"),
  e("e2", "B", "C"),
  e("e3", "C", "A"),
  e("e4", "B", "D"),
]);

const red1ChallengeGraph = g(
  [v("A", 160, 140), v("B", 340, 120), v("C", 520, 140), v("D", 250, 310), v("E", 440, 310)],
  []
);
const red1ChallengeSol = g(red1ChallengeGraph.vertices, [
  e("c1", "A", "B"),
  e("c2", "B", "C"),
  e("c3", "C", "E"),
  e("c4", "E", "D"),
  e("c5", "D", "A"),
]);

const red4Base = g(
  [
    v("A", 200, 120),
    v("B", 400, 120),
    v("C", 540, 240),
    v("D", 400, 360),
    v("E", 200, 360),
    v("F", 100, 240),
  ],
  []
);
const red4Sol = g(red4Base.vertices, [
  e("r1", "A", "B"),
  e("r2", "B", "C"),
  e("r3", "C", "D"),
  e("r4", "D", "E"),
  e("r5", "E", "F"),
  e("r6", "F", "A"),
  e("r7", "A", "D"),
  e("r8", "B", "E"),
  e("r9", "C", "F"),
]);

const red4Challenge = g(
  [v("A", 300, 100), v("B", 460, 200), v("C", 400, 360), v("D", 200, 360), v("E", 140, 200)],
  []
);

const red5Main = g(
  [v("A", 160, 140), v("B", 360, 140), v("C", 360, 320), v("D", 160, 320)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "A"), e("e5", "A", "C")]
);
const red5Partner = g(
  [v("1", 180, 120), v("2", 420, 220), v("3", 280, 340), v("4", 140, 260)],
  [e("p1", "1", "2"), e("p2", "2", "3"), e("p3", "3", "4"), e("p4", "4", "1"), e("p5", "2", "4")]
);

const red5ChallengeA = g(
  [
    v("A", 150, 140),
    v("B", 300, 100),
    v("C", 450, 140),
    v("D", 450, 300),
    v("E", 300, 340),
    v("F", 150, 300),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "E"),
    e("e5", "E", "F"),
    e("e6", "F", "A"),
  ]
);
const red5ChallengeB = g(
  [
    v("1", 150, 140),
    v("2", 260, 140),
    v("3", 205, 250),
    v("4", 400, 140),
    v("5", 510, 140),
    v("6", 455, 250),
  ],
  [
    e("p1", "1", "2"),
    e("p2", "2", "3"),
    e("p3", "3", "1"),
    e("p4", "4", "5"),
    e("p5", "5", "6"),
    e("p6", "6", "4"),
  ]
);

const red6Target = g(
  [v("A", 180, 150), v("B", 420, 150), v("C", 420, 330), v("D", 180, 330)],
  [e("t1", "A", "B"), e("t2", "A", "C"), e("t3", "B", "D"), e("t4", "C", "D")]
);
const red6ChallengeTarget = g(
  [v("A", 160, 140), v("B", 340, 140), v("C", 520, 140), v("D", 340, 320)],
  [e("c1", "A", "B"), e("c2", "B", "C"), e("c3", "A", "D"), e("c4", "C", "D")]
);

export const RED_LEVELS: Level[] = [
  {
    id: "red-1",
    world: "red",
    order: 1,
    title: "First Contact",
    mission: "Connect all 4 stations into one network using exactly 4 cables.",
    mechanic: "build",
    graph: red1Graph,
    params: { validationKind: "build-basic", targetVertices: 4, targetEdges: 4, requireConnected: true },
    hints: [
      "Tap Add Edge, then tap two vertices to link them.",
      "Every vertex must be reachable from every other vertex.",
      "Connect A-B, B-C, C-A, and B-D for 4 cables total.",
    ],
    referenceSolution: { graph: red1Solution },
    challenge: {
      graph: red1ChallengeGraph,
      params: { validationKind: "build-basic", targetVertices: 5, targetEdges: 5, requireConnected: true },
      referenceSolution: { graph: red1ChallengeSol },
      mission: "Connect all 5 stations into one network using exactly 5 cables.",
      hints: [
        "All 5 vertices are already on the board; add edges only.",
        "A connected graph on 5 vertices needs at least 4 edges; this mission requires exactly 5.",
        "Build a 5-cycle: A-B, B-C, C-E, E-D, D-A.",
      ],
    },
    par: 4,
    discoveryId: "red-1",
  },
  {
    id: "red-2",
    world: "red",
    order: 2,
    title: "Count the Handshakes",
    mission: "Tap vertices to inspect their degrees, then enter the sum of all degrees.",
    mechanic: "select-count",
    graph: g(
      [v("A", 170, 150), v("B", 360, 120), v("C", 520, 210), v("D", 340, 340), v("E", 170, 310)],
      [
        e("e1", "A", "B"),
        e("e2", "B", "C"),
        e("e3", "C", "D"),
        e("e4", "D", "E"),
        e("e5", "E", "A"),
        e("e6", "B", "D"),
      ]
    ),
    params: { validationKind: "select-degree-sum", inputLabel: "Sum of all degrees" },
    hints: [
      "Count how many edges touch each vertex and add those numbers up.",
      "Compare your total to the number of edges (6).",
      "Each of the 6 edges has 2 ends, so the sum is 12.",
    ],
    referenceSolution: { numericAnswer: 12 },
    challenge: {
      graph: g(
        [v("A", 160, 140), v("B", 360, 140), v("C", 540, 140), v("D", 260, 320), v("E", 440, 320)],
        [
          e("c1", "A", "B"),
          e("c2", "B", "C"),
          e("c3", "A", "D"),
          e("c4", "B", "D"),
          e("c5", "B", "E"),
          e("c6", "C", "E"),
          e("c7", "D", "E"),
        ]
      ),
      params: { validationKind: "select-degree-sum", inputLabel: "Sum of all degrees" },
      referenceSolution: { numericAnswer: 14 },
      mission: "Inspect the challenge graph's degrees, then enter the sum of all degrees.",
      hints: [
        "The challenge graph has 7 edges.",
        "Each edge adds 2 to the total degree sum.",
        "Sum = 2 x 7 = 14.",
      ],
    },
    par: 5,
    discoveryId: "red-2",
  },
  {
    id: "red-3",
    world: "red",
    order: 3,
    title: "One-Way Streets",
    mission: "Inspect incoming and outgoing arrows on this digraph, then enter total in-degree.",
    mechanic: "select-count",
    graph: g(
      [v("A", 160, 220), v("B", 340, 120), v("C", 520, 220), v("D", 340, 340)],
      [
        e("e1", "A", "B"),
        e("e2", "B", "C"),
        e("e3", "C", "D"),
        e("e4", "D", "A"),
        e("e5", "B", "D"),
      ],
      true
    ),
    params: { validationKind: "select-directed-balance", inputLabel: "Total in-degree" },
    hints: [
      "In-degree counts arrows pointing into a vertex.",
      "Add the in-degrees of A, B, C, and D.",
      "There are 5 one-way arrows, so total in-degree is 5.",
    ],
    referenceSolution: { numericAnswer: 5 },
    challenge: {
      graph: g(
        [v("A", 150, 150), v("B", 340, 120), v("C", 530, 150), v("D", 240, 320), v("E", 450, 320)],
        [
          e("c1", "A", "B"),
          e("c2", "B", "C"),
          e("c3", "A", "D"),
          e("c4", "D", "B"),
          e("c5", "B", "E"),
          e("c6", "E", "C"),
          e("c7", "D", "E"),
        ],
        true
      ),
      params: { validationKind: "select-directed-balance", inputLabel: "Total in-degree" },
      referenceSolution: { numericAnswer: 7 },
      mission: "Inspect the challenge digraph, then enter its total in-degree.",
      hints: [
        "Count the arrows in the challenge graph: there are 7.",
        "Each arrow contributes exactly 1 to the total in-degree.",
        "Total in-degree = 7.",
      ],
    },
    par: 4,
    discoveryId: "red-3",
  },
  {
    id: "red-4",
    world: "red",
    order: 4,
    title: "Everybody Has Three",
    mission: "Add edges until all 6 vertices have degree 3.",
    mechanic: "build",
    graph: red4Base,
    params: { validationKind: "build-regular", regularDegree: 3, targetVertices: 6 },
    hints: [
      "Six vertices of degree 3 need (6 x 3) / 2 = 9 edges.",
      "Start with the outer hexagon (6 edges), giving every vertex degree 2.",
      "Add the 3 long diagonals: A-D, B-E, and C-F.",
    ],
    referenceSolution: { graph: red4Sol },
    challenge: {
      graph: red4Challenge,
      params: {
        validationKind: "build-regular",
        regularDegree: 3,
        targetVertices: 5,
        expectImpossible: true,
        allowImpossibleButton: true,
      },
      referenceSolution: { boolAnswer: false },
      mission: "Try to make all 5 vertices have degree 3, or declare it impossible.",
      hints: [
        "5 vertices of degree 3 would need 15 endpoints.",
        "Every edge supplies 2 endpoints, and 15 is odd, so the sum cannot be 2|E|.",
        "No such graph exists: tap Declare Impossible.",
      ],
    },
    par: 9,
    discoveryId: "red-4",
  },
  {
    id: "red-5",
    world: "red",
    order: 5,
    title: "Twins or Strangers",
    mission: "Drag vertices to compare the graph with the partner diagram, then decide if they are isomorphic.",
    mechanic: "embed",
    graph: red5Main,
    params: {
      validationKind: "embed-isomorphism",
      partnerGraph: red5Partner,
      boolOptions: ["Isomorphic", "Not Isomorphic"],
    },
    hints: [
      "Compare the degree sequence of both graphs: two vertices of degree 3 and two of degree 2.",
      "Check whether the two degree-3 vertices are adjacent in both graphs.",
      "Mapping A->2, B->3, C->4, D->1 matches every edge, so they are Isomorphic.",
    ],
    referenceSolution: { boolAnswer: true },
    challenge: {
      graph: red5ChallengeA,
      params: {
        validationKind: "embed-isomorphism",
        partnerGraph: red5ChallengeB,
        boolOptions: ["Isomorphic", "Not Isomorphic"],
      },
      referenceSolution: { boolAnswer: false },
      mission: "Compare this 6-vertex graph with its partner diagram above, then decide whether they are isomorphic.",
      hints: [
        "Both graphs are 2-regular: every vertex has degree 2.",
        "The left graph is a single 6-cycle; the partner is two separate triangles.",
        "A single cycle cannot be relabelled into two disjoint triangles: Not Isomorphic.",
      ],
    },
    par: 3,
    discoveryId: "red-5",
  },
  {
    id: "red-6",
    world: "red",
    order: 6,
    title: "Three Ways to Write a Graph",
    mission: "Rebuild the exact graph specified by the adjacency matrix in the Ledger.",
    mechanic: "build",
    graph: g(red6Target.vertices, []),
    params: {
      validationKind: "build-from-representation",
      targetGraph: red6Target,
      representation: "matrix",
    },
    hints: [
      "A 1 at row i, column j means an edge connects vertex i and vertex j.",
      "Read only above the main diagonal since the matrix is symmetric.",
      "Connect A-B, A-C, B-D, and C-D.",
    ],
    referenceSolution: { graph: red6Target },
    challenge: {
      graph: g(red6ChallengeTarget.vertices, []),
      params: {
        validationKind: "build-from-representation",
        targetGraph: red6ChallengeTarget,
        representation: "list",
      },
      referenceSolution: { graph: red6ChallengeTarget },
      mission: "Rebuild the exact graph specified by the adjacency list in the Ledger.",
      hints: [
        "Each vertex lists its direct neighbours.",
        "The list is symmetric, so add every listed edge once.",
        "Connect A-B, B-C, A-D, and C-D.",
      ],
    },
    par: 4,
    discoveryId: "red-6",
  },
];
