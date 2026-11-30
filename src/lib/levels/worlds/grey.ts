import type { Level } from "../types";
import { e, g, v } from "./helpers";

const gr1Graph = g(
  [v("A", 140, 220), v("B", 310, 120), v("C", 490, 220), v("D", 310, 340)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "B")],
  true
);

const gr2Graph = g(
  [
    v("Spec", 120, 220),
    v("API", 280, 130),
    v("UI", 280, 310),
    v("Test", 460, 220),
    v("Ship", 610, 220),
  ],
  [
    e("e1", "Spec", "API"),
    e("e2", "Spec", "UI"),
    e("e3", "API", "Test"),
    e("e4", "UI", "Test"),
    e("e5", "Test", "Ship"),
  ],
  true
);

const gr3Graph = g(
  [
    v("A", 130, 150),
    v("B", 260, 150),
    v("C", 195, 290),
    v("D", 440, 150),
    v("E", 570, 290),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "A"),
    e("e4", "B", "D"),
    e("e5", "D", "E"),
    e("e6", "E", "D"),
  ],
  true
);

const gr4Tournament = g(
  [v("A", 170, 140), v("B", 470, 140), v("C", 470, 320), v("D", 170, 320)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "A"),
    e("e4", "A", "D"),
    e("e5", "B", "D"),
    e("e6", "C", "D"),
  ],
  true
);

const gr5EulerDigraph = g(
  [v("A", 170, 220), v("B", 340, 110), v("C", 510, 220), v("D", 340, 340)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "A"),
    e("e5", "B", "D"),
    e("e6", "D", "B"),
  ],
  true
);

const gr6Dag = g(
  [
    v("S", 110, 220),
    v("A", 270, 120),
    v("B", 270, 320),
    v("C", 450, 120),
    v("T", 600, 220),
  ],
  [
    e("e1", "S", "A", 4),
    e("e2", "S", "B", 6),
    e("e3", "A", "C", 5),
    e("e4", "C", "T", 3),
    e("e5", "B", "T", 4),
  ],
  true
);

export const GREY_LEVELS: Level[] = [
  {
    id: "grey-1",
    world: "grey",
    order: 1,
    title: "Arrows Have Rules",
    mission: "Select the vertices that form the directed cycle blocking this task graph.",
    mechanic: "select-count",
    graph: gr1Graph,
    params: { validationKind: "select-directed-cycle" },
    hints: [
      "Vertex A has in-degree 0, so it cannot lie on a cycle.",
      "Follow arrows starting from B: B -> C -> D -> B.",
      "Select B, C, and D.",
    ],
    referenceSolution: { selectedVertices: ["B", "C", "D"] },
    challenge: {
      graph: gr2Graph,
      params: {
        validationKind: "select-directed-cycle",
        boolOptions: ["Has Directed Cycle", "DAG (No Cycles)"],
      },
      referenceSolution: { boolAnswer: false },
      mission: "Inspect the challenge graph and decide whether it contains a directed cycle.",
      hints: [
        "A DAG admits a topological order of all its vertices.",
        "This graph has no directed cycle.",
        "Choose DAG (No Cycles).",
      ],
    },
    par: 3,
    discoveryId: "grey-1",
  },
  {
    id: "grey-2",
    world: "grey",
    order: 2,
    title: "Do This Before That",
    mission: "Tap tasks in a valid topological order so every prerequisite arrow points forward.",
    mechanic: "order",
    graph: gr2Graph,
    params: { validationKind: "order-topological" },
    hints: [
      "Only Spec has in-degree 0, so it must come first.",
      "API and UI can follow in either order before Test.",
      "Order: Spec -> API -> UI -> Test -> Ship.",
    ],
    referenceSolution: { sequence: ["Spec", "API", "UI", "Test", "Ship"] },
    challenge: {
      graph: gr6Dag,
      params: { validationKind: "order-topological" },
      referenceSolution: { sequence: ["S", "A", "B", "C", "T"] },
      mission: "Tap tasks in a valid topological order so every prerequisite arrow points forward.",
      hints: [
        "S has in-degree 0, so it comes first.",
        "A and B can follow in either order before C.",
        "Order: S -> A -> B -> C -> T.",
      ],
    },
    par: 5,
    discoveryId: "grey-2",
  },
  {
    id: "grey-3",
    world: "grey",
    order: 3,
    title: "Strong Teams",
    mission: "Inspect mutual reachability along one-way arrows, then enter the number of strongly connected components.",
    mechanic: "select-count",
    graph: gr3Graph,
    params: { validationKind: "select-scc", inputLabel: "Number of SCCs" },
    hints: [
      "{A, B, C} can all reach each other via A->B->C->A.",
      "{D, E} can reach each other via D->E->D, but cannot return to {A, B, C}.",
      "There are 2 strongly connected components.",
    ],
    referenceSolution: { numericAnswer: 2 },
    challenge: {
      graph: gr2Graph,
      params: { validationKind: "select-scc", inputLabel: "Number of SCCs in a 5-vertex DAG" },
      referenceSolution: { numericAnswer: 5 },
      mission: "Inspect the challenge DAG and enter the number of strongly connected components.",
      hints: [
        "A DAG has no directed cycles.",
        "Each vertex is therefore its own strongly connected component.",
        "There are 5 SCCs.",
      ],
    },
    par: 1,
    discoveryId: "grey-3",
  },
  {
    id: "grey-4",
    world: "grey",
    order: 4,
    title: "Round Robin",
    mission: "Trace a directed Hamiltonian path visiting all 4 players in this round-robin tournament.",
    mechanic: "trace",
    graph: gr4Tournament,
    params: { validationKind: "trace-hamiltonian", requireCycle: false },
    hints: [
      "D lost to everyone, so D must sit at the end of the chain.",
      "Start anywhere on the 3-cycle A -> B -> C.",
      "Trace A -> B -> C -> D.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D"] },
    challenge: {
      graph: gr4Tournament,
      params: { validationKind: "trace-hamiltonian", requireCycle: false },
      referenceSolution: { sequence: ["B", "C", "A", "D"] },
    },
    par: 4,
    discoveryId: "grey-4",
  },
  {
    id: "grey-5",
    world: "grey",
    order: 5,
    title: "One-Way Tours",
    mission: "Trace a directed Euler circuit covering all 6 one-way streets once and returning to start.",
    mechanic: "trace",
    graph: gr5EulerDigraph,
    params: { validationKind: "trace-euler", requireCircuit: true },
    hints: [
      "Every vertex has in-degree = out-degree, so a full circuit exists.",
      "Splice the B->D->B loop while traversing the outer 4-cycle.",
      "Trace A -> B -> D -> B -> C -> D -> A.",
    ],
    referenceSolution: { sequence: ["A", "B", "D", "B", "C", "D", "A"] },
    challenge: {
      graph: gr5EulerDigraph,
      params: { validationKind: "trace-euler", requireCircuit: true },
      referenceSolution: { sequence: ["B", "C", "D", "B", "D", "A", "B"] },
    },
    par: 7,
    discoveryId: "grey-5",
  },
  {
    id: "grey-6",
    world: "grey",
    order: 6,
    title: "Critical Path",
    mission: "Find the longest weighted chain from S to T in this project DAG and enter the minimum project time.",
    mechanic: "assign",
    graph: gr6Dag,
    params: { validationKind: "assign-critical-path", inputLabel: "Minimum project time" },
    hints: [
      "Bottom branch S -> B -> T takes 6 + 4 = 10.",
      "Top branch S -> A -> C -> T takes 4 + 5 + 3.",
      "Critical path duration is 12.",
    ],
    referenceSolution: { numericAnswer: 12 },
    challenge: {
      graph: g(
        [v("S", 120, 220), v("A", 300, 120), v("B", 300, 320), v("T", 520, 220)],
        [e("c1", "S", "A", 7), e("c2", "A", "T", 8), e("c3", "S", "B", 9), e("c4", "B", "T", 5)],
        true
      ),
      params: { validationKind: "assign-critical-path", inputLabel: "Minimum project time" },
      referenceSolution: { numericAnswer: 15 },
      mission: "Find the longest weighted chain from S to T in this DAG and enter the minimum project time.",
      hints: [
        "Top branch S -> A -> T takes 7 + 8 = 15.",
        "Bottom branch S -> B -> T takes 9 + 5 = 14.",
        "Minimum project time is 15.",
      ],
    },
    par: 1,
    discoveryId: "grey-6",
  },
];
