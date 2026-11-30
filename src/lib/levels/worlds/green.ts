import type { Level } from "../types";
import { e, g, v } from "./helpers";

const g1Graph = g(
  [v("S", 130, 230), v("A", 300, 120), v("B", 460, 120), v("T", 600, 230)],
  [
    e("e1", "S", "T", 10),
    e("e2", "S", "A", 2),
    e("e3", "A", "B", 2),
    e("e4", "B", "T", 3),
  ],
  true
);

const g2Graph = g(
  [v("S", 130, 230), v("A", 300, 120), v("B", 300, 340), v("C", 480, 140), v("T", 600, 260)],
  [
    e("e1", "S", "A", 4),
    e("e2", "S", "B", 2),
    e("e3", "B", "A", 1),
    e("e4", "A", "C", 3),
    e("e5", "B", "T", 8),
    e("e6", "C", "T", 2),
  ],
  true
);

const g3Graph = g(
  [v("S", 140, 230), v("A", 340, 120), v("B", 340, 340), v("T", 560, 230)],
  [
    e("e1", "S", "A", 4),
    e("e2", "S", "B", 5),
    e("e3", "B", "A", -3),
    e("e4", "A", "T", 2),
  ],
  true
);

const g4Graph = g(
  [v("S", 130, 220), v("A", 310, 120), v("B", 490, 120), v("C", 400, 320)],
  [
    e("e1", "S", "A", 3),
    e("e2", "A", "B", 2),
    e("e3", "B", "C", -4),
    e("e4", "C", "A", 3),
  ],
  true
);

const g4NegCycle = g(
  [v("S", 130, 220), v("A", 310, 120), v("B", 490, 120), v("C", 400, 320)],
  [
    e("c1", "S", "A", 2),
    e("c2", "A", "B", 1),
    e("c3", "B", "C", -4),
    e("c4", "C", "A", 1),
  ],
  true
);

const g5Graph = g(
  [v("A", 160, 150), v("B", 480, 150), v("C", 480, 330), v("D", 160, 330)],
  [
    e("e1", "A", "B", 3),
    e("e2", "B", "C", 2),
    e("e3", "C", "D", 1),
    e("e4", "A", "D", 9),
    e("e5", "D", "B", 4),
  ],
  true
);

const g6Graph = g(
  [
    v("S", 120, 240),
    v("A", 260, 120),
    v("B", 260, 360),
    v("C", 420, 240),
    v("D", 560, 140),
    v("G", 640, 240),
  ],
  [
    e("e1", "S", "A", 2),
    e("e2", "S", "B", 2),
    e("e3", "S", "C", 3),
    e("e4", "A", "D", 4),
    e("e5", "C", "G", 3),
    e("e6", "D", "G", 2),
  ],
  false
);

export const GREEN_LEVELS: Level[] = [
  {
    id: "green-1",
    world: "green",
    order: 1,
    title: "Shortest Is Not Fewest",
    mission: "Select the cheapest weighted route from S to T (not the 1-hop direct edge).",
    mechanic: "pick-edges",
    graph: g1Graph,
    params: { validationKind: "pick-shortest-path", startVertex: "S", goalVertex: "T" },
    hints: [
      "Direct edge S -> T costs 10.",
      "Add the weights along the upper detour S -> A -> B -> T.",
      "Select S->A (2), A->B (2), and B->T (3) for total cost 7.",
    ],
    referenceSolution: { selectedEdges: ["e2", "e3", "e4"] },
    challenge: {
      graph: g2Graph,
      params: { validationKind: "pick-shortest-path", startVertex: "S", goalVertex: "T" },
      referenceSolution: { selectedEdges: ["e2", "e3", "e4", "e6"] },
    },
    par: 3,
    discoveryId: "green-1",
  },
  {
    id: "green-2",
    world: "green",
    order: 2,
    title: "Greedy Courier",
    mission: "Settle vertices in Dijkstra's order from S: always pick the unvisited vertex with smallest distance.",
    mechanic: "traverse",
    graph: g2Graph,
    params: { validationKind: "traverse-dijkstra", startVertex: "S" },
    hints: [
      "From S (0), B is at distance 2 and A is at distance 4.",
      "Settling B relaxes B->A to distance 2 + 1 = 3.",
      "Order: S -> B -> A -> C -> T.",
    ],
    referenceSolution: { sequence: ["S", "B", "A", "C", "T"] },
    challenge: {
      graph: g1Graph,
      params: { validationKind: "traverse-dijkstra", startVertex: "S" },
      referenceSolution: { sequence: ["S", "A", "B", "T"] },
    },
    par: 4,
    discoveryId: "green-2",
  },
  {
    id: "green-3",
    world: "green",
    order: 3,
    title: "The Discount Trap",
    mission: "Dijkstra settles A at 4 and stops checking it. Enter the true shortest distance from S to T.",
    mechanic: "predict",
    graph: g3Graph,
    params: {
      validationKind: "predict-dijkstra-negative",
      startVertex: "S",
      goalVertex: "T",
      inputLabel: "True shortest distance S to T",
    },
    hints: [
      "Follow S -> B -> A -> T.",
      "5 + (-3) = 2 at A, then +2 to T.",
      "True shortest distance is 4.",
    ],
    referenceSolution: { numericAnswer: 4 },
    challenge: {
      graph: g3Graph,
      params: {
        validationKind: "predict-dijkstra-negative",
        startVertex: "S",
        goalVertex: "A",
        inputLabel: "True shortest distance S to A",
      },
      referenceSolution: { numericAnswer: 2 },
      mission: "Enter the true shortest distance from S to A in this negative-weight graph.",
      hints: [
        "Dijkstra would greedily settle A at 4.",
        "The path S -> B -> A costs 5 + (-3) = 2.",
        "True shortest distance is 2.",
      ],
    },
    par: 1,
    discoveryId: "green-3",
  },
  {
    id: "green-4",
    world: "green",
    order: 4,
    title: "Relax Everything",
    mission: "Relax all edges across rounds from S (negative weights allowed), then enter the shortest distance to C.",
    mechanic: "traverse",
    graph: g4Graph,
    params: {
      validationKind: "traverse-bellman-ford",
      startVertex: "S",
      goalVertex: "C",
      inputLabel: "Shortest distance S to C",
    },
    hints: [
      "Check the cycle A -> B -> C -> A: total weight is 2 - 4 + 3 = +1, so distances stabilize.",
      "Follow S -> A (3) -> B (5) -> C (1).",
      "Shortest distance from S to C is 1.",
    ],
    referenceSolution: { numericAnswer: 1 },
    challenge: {
      graph: g4NegCycle,
      params: {
        validationKind: "traverse-bellman-ford",
        startVertex: "S",
        expectNegativeCycle: true,
        boolOptions: ["Negative Cycle Exists", "No Negative Cycle"],
      },
      referenceSolution: { boolAnswer: true },
      mission: "Run Bellman-Ford on the challenge graph, then decide whether a reachable negative cycle exists.",
      hints: [
        "Relax every edge for |V|-1 rounds.",
        "One extra round still relaxes an edge, so a negative cycle is reachable.",
        "Choose Negative Cycle Exists.",
      ],
    },
    par: 2,
    discoveryId: "green-4",
  },
  {
    id: "green-5",
    world: "green",
    order: 5,
    title: "All Pairs",
    mission: "Use the Floyd-Warshall intermediate rounds to find the shortest distance from A to D.",
    mechanic: "assign",
    graph: g5Graph,
    params: {
      validationKind: "assign-floyd-warshall",
      queryFromIndex: 0,
      queryToIndex: 3,
      inputLabel: "Shortest distance A to D",
    },
    hints: [
      "Direct edge A -> D costs 9.",
      "Allowing B and C as intermediates unlocks A -> B -> C -> D.",
      "3 + 2 + 1 = 6.",
    ],
    referenceSolution: { numericAnswer: 6 },
    challenge: {
      graph: g5Graph,
      params: {
        validationKind: "assign-floyd-warshall",
        queryFromIndex: 3,
        queryToIndex: 2,
        inputLabel: "Shortest distance D to C",
      },
      referenceSolution: { numericAnswer: 6 },
      mission: "Use the Floyd-Warshall intermediate rounds to find the shortest distance from D to C.",
      hints: [
        "Start from the direct D -> C entry, if any.",
        "Allow intermediate vertices to shorten the route.",
        "The shortest D -> C distance is 6.",
      ],
    },
    par: 2,
    discoveryId: "green-5",
  },
  {
    id: "green-6",
    world: "green",
    order: 6,
    title: "Heuristic Boss",
    mission: "Compare Dijkstra and A* from S to G in the Ledger. Choose which reaches optimal cost exploring fewer vertices.",
    mechanic: "compare",
    graph: g6Graph,
    params: {
      validationKind: "compare-astar",
      startVertex: "S",
      goalVertex: "G",
      choices: [
        { id: "dijkstra", label: "Dijkstra" },
        { id: "astar", label: "A* (Euclidean heuristic)" },
      ],
    },
    hints: [
      "Dijkstra expands both A and B equally before reaching C.",
      "A* uses distance-to-G to prioritize C directly toward G.",
      "Choose A*.",
    ],
    referenceSolution: { choiceAnswer: "astar" },
    challenge: {
      graph: g6Graph,
      params: {
        validationKind: "compare-astar",
        startVertex: "A",
        goalVertex: "G",
        choices: [
          { id: "dijkstra", label: "Dijkstra" },
          { id: "astar", label: "A* (Euclidean heuristic)" },
        ],
      },
      referenceSolution: { choiceAnswer: "astar" },
      mission: "Compare Dijkstra and A* from A to G in the Ledger. Choose which reaches optimal cost exploring fewer vertices.",
      hints: [
        "Both algorithms find the same optimal cost.",
        "A* uses straight-line distance to G to expand fewer vertices.",
        "Choose A*.",
      ],
    },
    par: 1,
    discoveryId: "green-6",
  },
];
