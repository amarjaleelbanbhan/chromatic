import type { WorldId } from "@/lib/design/tokens";

export interface DiscoveryCard {
  id: string;
  world: WorldId;
  number: number;
  name: string;
  plain: string;
  formal: string;
  why: string;
}

export const DISCOVERIES: Record<string, DiscoveryCard> = {
  // RED: Foundations
  "red-1": {
    id: "red-1",
    world: "red",
    number: 1,
    name: "Graph, Vertex, and Edge",
    plain:
      "A graph models relationships using dots called vertices and connections called edges. Two vertices joined by an edge are adjacent.",
    formal: "G = (V, E), where V is a finite set of vertices and E is a set of unordered pairs {u, v} from V.",
    why: "Separating objects from their connections lets one structure represent networks, maps, and schedules.",
  },
  "red-2": {
    id: "red-2",
    world: "red",
    number: 2,
    name: "Handshaking Lemma",
    plain:
      "The degree of a vertex is its number of incident edges. Adding every vertex degree always gives twice the edge count, so odd-degree vertices come in pairs.",
    formal: "sum_{v in V} deg(v) = 2|E|, and |{v in V : deg(v) is odd}| is even.",
    why: "Each edge has two endpoints, so it adds exactly 2 to the total degree sum.",
  },
  "red-3": {
    id: "red-3",
    world: "red",
    number: 3,
    name: "Directed Degree Balance",
    plain:
      "In a directed graph (digraph), each arrow leaves one vertex (out-degree) and enters another (in-degree). Across the whole graph, total arrows out equal total arrows in.",
    formal: "sum_{v in V} deg^-(v) = sum_{v in V} deg^+(v) = |E|.",
    why: "Every directed edge contributes +1 to its tail's out-degree and +1 to its head's in-degree.",
  },
  "red-4": {
    id: "red-4",
    world: "red",
    number: 4,
    name: "Regular Graphs and Parity",
    plain:
      "A k-regular graph gives every vertex the exact same degree k. When k is odd, the number of vertices must be even.",
    formal: "If G is k-regular on n vertices, then k * n = 2|E|, so k * n must be even.",
    why: "By the Handshaking Lemma, an odd degree times an odd vertex count cannot equal 2|E|.",
  },
  "red-5": {
    id: "red-5",
    world: "red",
    number: 5,
    name: "Graph Isomorphism",
    plain:
      "Two drawings show the same graph if you can relabel vertices so all connections match. Equal degree sequences are necessary, but not enough to guarantee a match.",
    formal: "G1 ~= G2 iff there exists a bijection f: V1 -> V2 such that {u,v} in E1 iff {f(u),f(v)} in E2.",
    why: "A graph is defined by adjacency structure, not by where vertices sit on the page.",
  },
  "red-6": {
    id: "red-6",
    world: "red",
    number: 6,
    name: "Adjacency Matrix vs. List",
    plain:
      "An adjacency matrix stores a grid of 0s and 1s for instant edge lookup; an adjacency list stores each vertex's neighbors to save memory on sparse graphs.",
    formal: "Matrix uses O(|V|^2) space with O(1) lookup; list uses O(|V| + |E|) space with O(deg(v)) lookup.",
    why: "Dense graphs fill the matrix efficiently, while sparse graphs waste most matrix entries on zeros.",
  },

  // ORANGE: Explorer
  "orange-1": {
    id: "orange-1",
    world: "orange",
    number: 7,
    name: "Walk, Trail, Path, and Cycle",
    plain:
      "A walk repeats anything; a trail repeats no edges; a path repeats no vertices; a cycle is a closed path returning to its start.",
    formal: "Walk: v0,e1,v1...; Trail: distinct edges; Path: distinct vertices; Cycle: closed path with |E| >= 3.",
    why: "Tightening repetition rules distinguishes simple routes from meandering detours.",
  },
  "orange-2": {
    id: "orange-2",
    world: "orange",
    number: 8,
    name: "Connected Components",
    plain:
      "A connected component is a maximal island of vertices that can all reach one another. Adding one edge between two islands merges them into one.",
    formal: "Components partition V into equivalence classes under mutual reachability; bridging two reduces c(G) by 1.",
    why: "Reachability is reflexive, symmetric, and transitive in undirected graphs.",
  },
  "orange-3": {
    id: "orange-3",
    world: "orange",
    number: 9,
    name: "Breadth-First Search (BFS)",
    plain:
      "Using a first-in, first-out queue, BFS explores vertices in expanding distance layers from the start. The first time it reaches a vertex is via a fewest-edge path.",
    formal: "BFS visits all vertices at hop distance d before any vertex at distance d + 1, running in O(|V| + |E|).",
    why: "Queue order guarantees nearer vertices are always expanded before farther ones.",
  },
  "orange-4": {
    id: "orange-4",
    world: "orange",
    number: 10,
    name: "Depth-First Search (DFS)",
    plain:
      "Using a last-in, first-out stack, DFS plunges down one branch until stuck, then backtracks. Edges back to an ancestor on the stack reveal cycles.",
    formal: "DFS partitions edges into tree edges and back edges (in undirected graphs), running in O(|V| + |E|).",
    why: "A back edge connects a vertex to an active ancestor, closing a cycle.",
  },
  "orange-5": {
    id: "orange-5",
    world: "orange",
    number: 11,
    name: "Bridges and Articulation Points",
    plain:
      "A bridge is an edge whose removal disconnects a component; an articulation point is a vertex whose removal does the same. Neither lies on a cycle.",
    formal: "Edge e is a bridge iff e belongs to no cycle; vertex v is an articulation point iff c(G - v) > c(G).",
    why: "Cycle edges always leave an alternate route around the removed connection.",
  },
  "orange-6": {
    id: "orange-6",
    world: "orange",
    number: 12,
    name: "BFS vs. DFS Trade-Offs",
    plain:
      "BFS guarantees the fewest-edge path but can hold an entire wide frontier in memory. DFS uses less memory on deep graphs and finds cycles, but may return long paths.",
    formal: "BFS space is O(width) and optimal for unweighted shortest paths; DFS space is O(depth).",
    why: "Queue vs. stack order trades shortest-path optimality for deep-branch exploration.",
  },

  // YELLOW: Trees
  "yellow-1": {
    id: "yellow-1",
    world: "yellow",
    number: 13,
    name: "Tree Edge Count",
    plain:
      "A tree is a connected graph with no cycles. On n vertices it always has exactly n - 1 edges; adding one more edge always creates a cycle.",
    formal: "For a graph G on n vertices, any two of {connected, acyclic, |E| = n - 1} imply the third.",
    why: "Starting from n isolated vertices, each cycle-free edge reduces component count by 1 until 1 remains.",
  },
  "yellow-2": {
    id: "yellow-2",
    world: "yellow",
    number: 14,
    name: "Spanning Trees and Cayley's Formula",
    plain:
      "A spanning tree connects every vertex of a graph using n - 1 edges and no cycles. A complete graph on n labeled vertices has n^(n-2) distinct spanning trees.",
    formal: "tau(K_n) = n^(n-2) for all integers n >= 2.",
    why: "Each labeled tree corresponds uniquely to a sequence of length n - 2 chosen from n labels.",
  },
  "yellow-3": {
    id: "yellow-3",
    world: "yellow",
    number: 15,
    name: "Kruskal's Algorithm",
    plain:
      "Sort edges from cheapest to costliest and accept each edge that does not close a cycle. Union-Find tracks which vertices are already joined.",
    formal: "Greedily adding minimum-weight edges across distinct components produces a Minimum Spanning Tree in O(|E| log |E|).",
    why: "Every accepted edge is the lightest link crossing the cut between its two components.",
  },
  "yellow-4": {
    id: "yellow-4",
    world: "yellow",
    number: 16,
    name: "Prim's Algorithm and the Cut Property",
    plain:
      "Grow one tree from a starting vertex by repeatedly adding the cheapest edge that crosses from the tree to an outside vertex.",
    formal: "Cut Property: the unique lightest edge crossing any partition (S, V \\ S) belongs to every MST.",
    why: "Swapping a heavier crossing edge for the lightest one keeps connectivity and strictly lowers total cost.",
  },
  "yellow-5": {
    id: "yellow-5",
    world: "yellow",
    number: 17,
    name: "Prufer Sequences",
    plain:
      "Repeatedly delete the smallest-labeled leaf and write down its neighbor. The resulting length-(n - 2) code uniquely reconstructs the original labeled tree.",
    formal: "Prufer encoding is a bijection between labeled trees on {1..n} and {1..n}^(n-2).",
    why: "A vertex's degree in the tree is always 1 plus the number of times it appears in the sequence.",
  },
  "yellow-6": {
    id: "yellow-6",
    world: "yellow",
    number: 18,
    name: "Cycle Property and MST Uniqueness",
    plain:
      "The strictly heaviest edge on any cycle can never belong to a minimum spanning tree. When all edge weights are distinct, the MST is unique.",
    formal: "Cycle Property: if e is the unique maximum-weight edge of a cycle C, then e is in no MST.",
    why: "Replacing that heaviest edge with another edge from the same cycle preserves connectivity at lower cost.",
  },

  // GREEN: Pathfinder
  "green-1": {
    id: "green-1",
    world: "green",
    number: 19,
    name: "Weighted Shortest Path",
    plain:
      "When edges carry costs (weights), the fewest-hop route can be far more expensive than a multi-hop detour. Shortest path means minimum total weight.",
    formal: "d(s, t) = min_{P: s ~> t} sum_{e in P} w(e).",
    why: "Hop count ignores edge costs, treating every edge as weight 1.",
  },
  "green-2": {
    id: "green-2",
    world: "green",
    number: 20,
    name: "Dijkstra's Algorithm",
    plain:
      "Always settle the unvisited vertex with the smallest tentative distance, then relax its outgoing edges. With non-negative weights, settled distances never decrease later.",
    formal: "For w(e) >= 0, settling u = argmin_{v not in S} dist[v] guarantees dist[u] = d(s, u).",
    why: "Any detour through another unsettled vertex already costs at least dist[u] plus non-negative edges.",
  },
  "green-3": {
    id: "green-3",
    world: "green",
    number: 21,
    name: "Why Non-Negative Weights Matter",
    plain:
      "A negative edge can shrink a path after a vertex was already settled. Once settled, Dijkstra never rechecks it and can return a suboptimal cost.",
    formal: "If some edge has w(e) < 0, the greedy invariant dist[u] <= dist[v] + w(v,u) fails.",
    why: "A longer initial path can drop below an already-settled vertex once it crosses a negative edge.",
  },
  "green-4": {
    id: "green-4",
    world: "green",
    number: 22,
    name: "Bellman-Ford and Negative Cycles",
    plain:
      "Relaxing every edge |V| - 1 times finds shortest paths even with negative weights. If any edge still improves on round |V|, a reachable negative cycle exists.",
    formal: "After |V| - 1 full relaxation passes, an additional improvement exists iff a negative-weight cycle is reachable.",
    why: "Any simple shortest path uses at most |V| - 1 edges; more edges imply a repeating negative loop.",
  },
  "green-5": {
    id: "green-5",
    world: "green",
    number: 23,
    name: "Floyd-Warshall All-Pairs",
    plain:
      "Build a full distance table by allowing one more intermediate vertex each round. Either the shortest path skips k or goes through k.",
    formal: "D^(k)[i][j] = min(D^(k-1)[i][j], D^(k-1)[i][k] + D^(k-1)[k][j]) in O(|V|^3).",
    why: "Dynamic programming over allowed intermediate vertices covers every simple path in |V| rounds.",
  },
  "green-6": {
    id: "green-6",
    world: "green",
    number: 24,
    name: "A* and Admissible Heuristics",
    plain:
      "A* prioritizes vertices by cost-so-far plus an estimated distance to the goal. If the estimate never overestimates the true remaining cost, A* stays optimal while exploring fewer nodes.",
    formal: "f(v) = g(v) + h(v) finds an optimal path whenever 0 <= h(v) <= d(v, goal) for all v.",
    why: "An admissible heuristic steers search toward the goal without ever hiding a cheaper route.",
  },

  // BLUE: Flow
  "blue-1": {
    id: "blue-1",
    world: "blue",
    number: 25,
    name: "Flow Networks and Conservation",
    plain:
      "In a flow network, every pipe carries between 0 and its capacity. Except at the source and sink, flow entering a vertex must equal flow leaving it.",
    formal: "0 <= f(e) <= c(e) for all e in E, and sum_{u} f(u,v) = sum_{w} f(v,w) for all v not in {s, t}.",
    why: "Intermediate vertices neither create nor store material; only the source emits and the sink absorbs.",
  },
  "blue-2": {
    id: "blue-2",
    world: "blue",
    number: 26,
    name: "Augmenting Paths (Ford-Fulkerson)",
    plain:
      "Repeatedly find any path from source to sink with spare capacity and push the bottleneck amount along it. Total flow rises until no such path remains.",
    formal: "A flow f is maximum iff its residual network G_f contains no augmenting s-t path.",
    why: "Each augmenting path increases total flow by at least its positive bottleneck capacity.",
  },
  "blue-3": {
    id: "blue-3",
    world: "blue",
    number: 27,
    name: "Residual Graph and Back Edges",
    plain:
      "A greedy push can block a better flow. Residual back edges let later paths cancel earlier flow and reroute it without restarting from scratch.",
    formal: "For flow f(u,v) > 0, G_f includes reverse edge (v,u) with residual capacity f(u,v).",
    why: "Pushing flow backward along (v,u) cancels earlier flow on (u,v) while preserving conservation.",
  },
  "blue-4": {
    id: "blue-4",
    world: "blue",
    number: 28,
    name: "s-t Cuts and Cut Capacity",
    plain:
      "An s-t cut splits vertices into a source side S and sink side T. Its capacity is the sum of capacities of edges pointing from S to T.",
    formal: "cap(S, T) = sum_{u in S, v in T} c(u, v); every feasible flow satisfies |f| <= cap(S, T).",
    why: "All flow leaving source s must cross from S into T through those forward edges.",
  },
  "blue-5": {
    id: "blue-5",
    world: "blue",
    number: 29,
    name: "Max-Flow Min-Cut Theorem",
    plain:
      "The largest flow a network can carry always equals the smallest s-t cut capacity. Edmonds-Karp picks shortest augmenting paths by BFS to terminate in polynomial time.",
    formal: "max |f| = min_{(S,T)} cap(S, T); Edmonds-Karp runs in O(|V| |E|^2).",
    why: "When no augmenting path remains, vertices reachable from s in G_f define a saturated cut.",
  },
  "blue-6": {
    id: "blue-6",
    world: "blue",
    number: 30,
    name: "Reductions to Network Flow",
    plain:
      "Many assignment and scheduling puzzles turn into max-flow by adding a supersource, a supersink, and unit-capacity edges.",
    formal: "Maximum bipartite matching reduces to unit-capacity s-t max flow with |M| = |f*|.",
    why: "Integer capacities guarantee an integer max flow, so each unit of flow selects one clean pair.",
  },

  // PURPLE: Matching
  "purple-1": {
    id: "purple-1",
    world: "purple",
    number: 31,
    name: "Bipartite Graphs and Odd Cycles",
    plain:
      "A graph is bipartite if its vertices split into two sides with every edge crossing between them. An odd-length cycle makes that split impossible.",
    formal: "A graph G is bipartite (2-colorable) iff G contains no cycle of odd length.",
    why: "Colors must alternate around any cycle, forcing an even number of steps to return cleanly.",
  },
  "purple-2": {
    id: "purple-2",
    world: "purple",
    number: 32,
    name: "Maximal vs. Maximum Matching",
    plain:
      "A matching pairs vertices using edges that share no endpoints. A maximal matching cannot add another edge directly, yet a larger maximum matching may still exist.",
    formal: "M is maximal if no M cup {e} is a matching; M is maximum if |M| >= |M'| for all matchings M'.",
    why: "A greedy edge choice can block two other edges that would have increased total pairs by one.",
  },
  "purple-3": {
    id: "purple-3",
    world: "purple",
    number: 33,
    name: "Augmenting Paths and Berge's Theorem",
    plain:
      "An alternating path between two unmatched vertices has one more unmatched edge than matched edge. Flipping it increases the matching size by one.",
    formal: "Berge's Theorem: a matching M is maximum iff G contains no M-augmenting path.",
    why: "The symmetric difference of M and a larger matching always decomposes into paths, at least one augmenting.",
  },
  "purple-4": {
    id: "purple-4",
    world: "purple",
    number: 34,
    name: "Hall's Marriage Theorem",
    plain:
      "Every vertex on the left side of a bipartite graph can be matched if and only if no subset of left vertices collectively touches fewer neighbors on the right.",
    formal: "A matching covers X iff |N(S)| >= |S| for every subset S subseteq X.",
    why: "If k vertices share fewer than k choices, the pigeonhole principle leaves at least one unmatched.",
  },
  "purple-5": {
    id: "purple-5",
    world: "purple",
    number: 35,
    name: "Gale-Shapley Stable Matching",
    plain:
      "A matching is unstable if two unmatched people both prefer each other over their current partners. Deferred-acceptance proposals always finish with zero blocking pairs.",
    formal: "Gale-Shapley terminates in at most n^2 proposals and yields a stable, proposer-optimal matching.",
    why: "Receivers only trade up, so no proposer can form a blocking pair with someone who rejected them.",
  },
  "purple-6": {
    id: "purple-6",
    world: "purple",
    number: 36,
    name: "Hungarian Method and Konig's Theorem",
    plain:
      "The Hungarian method finds a minimum-cost perfect matching using vertex potentials. In every bipartite graph, maximum matching size equals minimum vertex cover size.",
    formal: "Konig's Theorem: for any bipartite graph G, nu(G) = tau(G).",
    why: "Every vertex cover must touch at least one endpoint of each matched edge, and alternating BFS hits equality.",
  },

  // PINK: Coloring
  "pink-1": {
    id: "pink-1",
    world: "pink",
    number: 37,
    name: "Proper Vertex Coloring",
    plain:
      "A proper coloring assigns a color to each vertex so no two adjacent vertices share the same color. Each color class is an independent set.",
    formal: "c: V -> {1..k} is proper iff c(u) != c(v) for all {u, v} in E.",
    why: "Adjacent vertices represent conflicts that cannot share the same slot or label.",
  },
  "pink-2": {
    id: "pink-2",
    world: "pink",
    number: 38,
    name: "Chromatic Number and Clique Bound",
    plain:
      "The chromatic number chi(G) is the fewest colors needed for a proper coloring. A clique of size k forces at least k different colors.",
    formal: "chi(G) >= omega(G), where omega(G) is the maximum clique size.",
    why: "In a clique, every pair of vertices is adjacent, so no two can reuse a color.",
  },
  "pink-3": {
    id: "pink-3",
    world: "pink",
    number: 39,
    name: "Greedy Coloring Depends on Order",
    plain:
      "Greedy coloring gives each vertex the first available color. A good vertex order hits the optimum, while a poor order can waste extra colors.",
    formal: "Greedy coloring uses between chi(G) and Delta(G) + 1 colors depending on permutation pi.",
    why: "Early greedy choices can lock neighbors into different colors before a shared vertex is reached.",
  },
  "pink-4": {
    id: "pink-4",
    world: "pink",
    number: 40,
    name: "Max-Degree Bound and Brooks' Theorem",
    plain:
      "A graph with maximum degree Delta never needs more than Delta + 1 colors. Except for complete graphs and odd cycles, Delta colors are always enough.",
    formal: "Brooks' Theorem: for connected G not K_n or an odd cycle, chi(G) <= Delta(G).",
    why: "Each vertex has at most Delta neighbors, leaving at least one free color from Delta + 1 choices.",
  },
  "pink-5": {
    id: "pink-5",
    world: "pink",
    number: 41,
    name: "Coloring as Conflict Scheduling",
    plain:
      "Model each exam or task as a vertex and each shared resource as an edge. The chromatic number gives the fewest time slots needed with zero clashes.",
    formal: "Minimum conflict-free schedule length equals chi(G_conflict).",
    why: "Vertices receiving the same color have no edges between them and can safely run simultaneously.",
  },
  "pink-6": {
    id: "pink-6",
    world: "pink",
    number: 42,
    name: "Edge Coloring and Vizing's Theorem",
    plain:
      "Proper edge coloring ensures no two edges meeting at the same vertex share a color. Every simple graph needs either Delta or Delta + 1 edge colors.",
    formal: "Vizing's Theorem: Delta(G) <= chi'(G) <= Delta(G) + 1 for every simple graph G.",
    why: "A vertex of degree Delta requires Delta distinct colors on its incident edges, and one extra resolves all clashes.",
  },

  // BROWN: Circuits
  "brown-1": {
    id: "brown-1",
    world: "brown",
    number: 43,
    name: "The Konigsberg Bridge Problem",
    plain:
      "Crossing every bridge once means entering and leaving each intermediate landmass equally often. With four odd-degree landmasses, no single tour can cross all seven bridges.",
    formal: "A connected multigraph with more than two odd-degree vertices admits no Euler trail.",
    why: "Every intermediate visit uses two edges (one in, one out), requiring even degree.",
  },
  "brown-2": {
    id: "brown-2",
    world: "brown",
    number: 44,
    name: "Euler's Theorem for Circuits and Paths",
    plain:
      "A connected graph has an Euler circuit (using every edge once and returning to start) iff every vertex has even degree, and an open Euler trail iff exactly two are odd.",
    formal: "Connected G is Eulerian iff all deg(v) are even; semi-Eulerian iff |{v : deg(v) odd}| in {0, 2}.",
    why: "Only the start and end vertices of an open trail can have unpaired odd degree.",
  },
  "brown-3": {
    id: "brown-3",
    world: "brown",
    number: 45,
    name: "Hierholzer's Algorithm",
    plain:
      "Follow unused edges until returning to your start to form a cycle. Whenever a vertex on that cycle still has unused edges, splice in its cycle until all edges are used.",
    formal: "Hierholzer constructs an Euler circuit in O(|V| + |E|) time by splicing edge-disjoint cycles.",
    why: "Removing a cycle leaves all remaining degrees even, so every unused edge belongs to another closed cycle.",
  },
  "brown-4": {
    id: "brown-4",
    world: "brown",
    number: 46,
    name: "Hamiltonian Cycles vs. Euler Circuits",
    plain:
      "Euler circuits visit every edge once; Hamiltonian cycles visit every vertex once. Unlike Euler's quick degree check, no simple degree rule characterizes all Hamiltonian graphs.",
    formal: "Dirac: min deg(v) >= n/2 (n >= 3) implies Hamiltonian; Ore: deg(u) + deg(v) >= n for all non-adjacent u, v implies Hamiltonian.",
    why: "High minimum degree forces enough edges to weave all vertices into a single spanning cycle.",
  },
  "brown-5": {
    id: "brown-5",
    world: "brown",
    number: 47,
    name: "Traveling Salesman and Greedy Failure",
    plain:
      "The Traveling Salesman Problem seeks the cheapest tour visiting every vertex once. Always jumping to the nearest unvisited neighbor can force an expensive return edge at the end.",
    formal: "Nearest-neighbor TSP is a heuristic that can exceed the optimal tour cost OPT arbitrarily on general weights.",
    why: "Short local steps ignore the global geometry needed to close the final leg cheaply.",
  },
  "brown-6": {
    id: "brown-6",
    world: "brown",
    number: 48,
    name: "Route Inspection (Chinese Postman)",
    plain:
      "To traverse every edge at least once at minimum cost, pair up odd-degree vertices via shortest paths and duplicate those edges so every degree becomes even.",
    formal: "Minimum closed walk covering E has weight w(E) + min-weight perfect matching on odd-degree vertices.",
    why: "Adding shortest paths between paired odd vertices fixes parity with the least extra distance.",
  },

  // GREY: Directed
  "grey-1": {
    id: "grey-1",
    world: "grey",
    number: 49,
    name: "DAGs vs. Directed Cycles",
    plain:
      "A Directed Acyclic Graph (DAG) has no directed loops, so dependencies can be completed without deadlock. Even one directed cycle makes every vertex on it wait on itself.",
    formal: "A digraph D is a DAG iff it contains no directed cycle v0 -> v1 -> ... -> v0.",
    why: "A cycle creates a circular prerequisite where no task in the loop can start first.",
  },
  "grey-2": {
    id: "grey-2",
    world: "grey",
    number: 50,
    name: "Topological Sort (Kahn's Algorithm)",
    plain:
      "Repeatedly pick a vertex with in-degree 0, place it next in line, and remove its outgoing arrows. Every arrow then points strictly forward in the sequence.",
    formal: "A digraph admits a topological ordering (u before v for all u -> v) iff it is a DAG; Kahn runs in O(|V|+|E|).",
    why: "Every finite DAG has at least one source vertex with in-degree 0.",
  },
  "grey-3": {
    id: "grey-3",
    world: "grey",
    number: 51,
    name: "Strongly Connected Components (Kosaraju)",
    plain:
      "A strongly connected component (SCC) is a maximal team where every member can reach every other along directed edges. Kosaraju finds all SCCs in two DFS passes.",
    formal: "SCCs partition V by mutual directed reachability; contracting each SCC yields a DAG in O(|V|+|E|).",
    why: "Running DFS on the reversed graph in reverse finish order isolates sink components one by one.",
  },
  "grey-4": {
    id: "grey-4",
    world: "grey",
    number: 52,
    name: "Redei's Theorem for Tournaments",
    plain:
      "A tournament directs every edge of a complete graph (every pair plays once). No matter who beats whom, there is always a chain visiting every player once.",
    formal: "Redei's Theorem: every finite tournament contains a directed Hamiltonian path.",
    why: "By induction, any new player can be inserted at the front, back, or at the first beat-loss transition.",
  },
  "grey-5": {
    id: "grey-5",
    world: "grey",
    number: 53,
    name: "Eulerian Directed Graphs",
    plain:
      "A weakly connected one-way street network has a full closed tour using every street once if and only if every intersection has equal in-degree and out-degree.",
    formal: "A connected digraph has a directed Euler circuit iff deg^-(v) = deg^+(v) for every vertex v.",
    why: "Each time the tour enters a vertex along an incoming arrow, it needs a matching unused outgoing arrow.",
  },
  "grey-6": {
    id: "grey-6",
    world: "grey",
    number: 54,
    name: "Critical Path in a DAG",
    plain:
      "Even when independent tasks run in parallel, a project cannot finish faster than its longest weighted chain of dependencies. That chain is the critical path.",
    formal: "In a weighted DAG, earliest finish time equals max-weight path length, computed in O(|V|+|E|) via topological order.",
    why: "Delaying any task on the longest chain directly pushes back the final completion time.",
  },

  // WHITE: Planar
  "white-1": {
    id: "white-1",
    world: "white",
    number: 55,
    name: "Planar Graphs and Embeddings",
    plain:
      "A graph is planar if it can be drawn on a flat sheet with zero edge crossings. Crossing edges in one drawing do not mean the graph is non-planar.",
    formal: "G is planar iff it admits a drawing in R^2 whose edges intersect only at shared endpoints.",
    why: "Planarity is a property of the abstract graph, independent of any one tangled layout.",
  },
  "white-2": {
    id: "white-2",
    world: "white",
    number: 56,
    name: "Euler's Planar Formula",
    plain:
      "In any connected planar drawing, vertices minus edges plus faces (counting the unbounded outer region) always equals 2.",
    formal: "For any connected planar embedding: V - E + F = 2.",
    why: "Adding a leaf increments V and E by 1; closing a cycle increments E and F by 1, preserving V - E + F.",
  },
  "white-3": {
    id: "white-3",
    world: "white",
    number: 57,
    name: "Planar Edge Bound, K5, and K3,3",
    plain:
      "A simple planar graph on V >= 3 vertices has at most 3V - 6 edges (and 2V - 4 if triangle-free). K5 and K3,3 break these limits, so they can never be untangled.",
    formal: "|E| <= 3|V| - 6 (general) and |E| <= 2|V| - 4 (triangle-free); K5 has 10 > 9 and K3,3 has 9 > 8.",
    why: "Each face needs at least 3 boundary edges (4 without triangles), bounding 2E >= 3F in Euler's formula.",
  },
  "white-4": {
    id: "white-4",
    world: "white",
    number: 58,
    name: "Kuratowski's and Wagner's Theorems",
    plain:
      "Every non-planar graph hides a stretched copy (subdivision) of K5 or K3,3 inside it. Those two graphs are the complete obstruction to planarity.",
    formal: "Kuratowski: G is planar iff it contains no subgraph homeomorphic to K5 or K3,3 (equivalently, no K5 or K3,3 minor).",
    why: "Any non-planar obstruction can be reduced by deleting edges and contracting paths down to K5 or K3,3.",
  },
  "white-5": {
    id: "white-5",
    world: "white",
    number: 59,
    name: "Dual Graphs",
    plain:
      "Place one vertex inside each face of a planar drawing and connect two face-vertices whenever their regions share a border edge. The result is the dual graph.",
    formal: "For a planar embedding G, the dual G* has |V*| = F, |E*| = E, and |F*| = V.",
    why: "Duals turn map-coloring problems into standard vertex-coloring problems.",
  },
  "white-6": {
    id: "white-6",
    world: "white",
    number: 60,
    name: "The Four Color Theorem",
    plain:
      "Every loopless planar graph can be properly colored with at most four colors. Its 1976 proof by Appel and Haken was the first major theorem proved with computer assistance.",
    formal: "For every loopless planar graph G, chi(G) <= 4.",
    why: "Every planar graph contains at least one unavoidable configuration reducible to a 4-colorable smaller graph.",
  },

  // BLACK: Hard Problems
  "black-1": {
    id: "black-1",
    world: "black",
    number: 61,
    name: "Certificates and the Class NP",
    plain:
      "Even when finding a solution takes huge search, checking a proposed answer (certificate) can be instant. Problems with fast verifiers define the class NP.",
    formal: "L in NP iff there exists a polynomial-time verifier V(x, c) accepting iff x in L for some certificate c.",
    why: "Checking adjacency along a candidate solution takes polynomial steps even if candidates grow exponentially.",
  },
  "black-2": {
    id: "black-2",
    world: "black",
    number: 62,
    name: "The Clique Problem",
    plain:
      "A k-clique is a group of k vertices where every pair is directly connected. Checking a candidate clique takes k(k-1)/2 checks, while finding the largest is NP-complete.",
    formal: "CLIQUE = {(G, k) : G has a complete subgraph of size k} is NP-complete.",
    why: "No known polynomial algorithm avoids exploring overlapping subsets of high-degree vertices.",
  },
  "black-3": {
    id: "black-3",
    world: "black",
    number: 63,
    name: "Independent Set and Vertex Cover",
    plain:
      "An independent set has no edges inside it; a vertex cover touches every edge. A set S is independent if and only if the remaining vertices V \\ S form a vertex cover.",
    formal: "S is an independent set iff V \\ S is a vertex cover; hence alpha(G) + tau(G) = |V|.",
    why: "Having no edge with both endpoints in S is identical to every edge having at least one endpoint outside S.",
  },
  "black-4": {
    id: "black-4",
    world: "black",
    number: 64,
    name: "Dominating Set and Greedy Approximation",
    plain:
      "A dominating set ensures every vertex is either chosen or adjacent to a chosen vertex. Greedily picking the highest-coverage vertex is fast but can miss the true minimum.",
    formal: "Greedy dominating set achieves an O(ln |V|) approximation ratio; exact MIN-DOMINATING-SET is NP-hard.",
    why: "One high-degree hub can trap greedy into needing extra vertices that two moderate hubs would have covered.",
  },
  "black-5": {
    id: "black-5",
    world: "black",
    number: 65,
    name: "Backtracking and Exponential Blow-Up",
    plain:
      "Searching for a Hamiltonian cycle branches across permutations that grow factorially. Pruning dead ends early cuts the search tree drastically, though worst-case growth remains exponential.",
    formal: "Naive permutation search inspects O(n!) routes; degree-1 and connectivity pruning eliminates infeasible branches early.",
    why: "A single forced dead end invalidates millions of downstream extensions at once.",
  },
  "black-6": {
    id: "black-6",
    world: "black",
    number: 66,
    name: "Reductions and NP-Completeness",
    plain:
      "A clique in G is an independent set in the complement graph G-bar. Translating one hard problem into another in polynomial time proves they share the same computational hardness.",
    formal: "(G, k) in CLIQUE iff (G_bar, k) in INDEPENDENT-SET; a polynomial reduction A <=_p B transfers hardness.",
    why: "Flipping edges into non-edges maps all-adjacent subsets directly onto no-adjacent subsets.",
  },
};

export const DISCOVERY_LIST: DiscoveryCard[] = Object.values(DISCOVERIES).sort(
  (a, b) => a.number - b.number
);
