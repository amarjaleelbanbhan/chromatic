import type { Level } from "@/lib/quest/types";
import {
  disconnectedTriangles,
  figureEight,
  loopAndParallel,
  parallelTriple,
  starK13,
} from "./graphs";

export const LEVEL_6_1: Level = {
  id: "6.1",
  chapter: "ch6",
  index: 1,
  title: "Eulerian Multigraphs",
  subtitle: "Walks, trails, loops and the bridges of Königsberg",
  objectives: [
    "Define a multigraph, a loop and parallel edges, and state the degree conventions.",
    "Distinguish a walk, a trail, a path, a circuit, an Euler trail and an Euler circuit.",
    "Compute degrees in a multigraph where a loop contributes 2 and parallel edges are distinct.",
    "Trace an Euler trail or Euler circuit that uses every edge exactly once.",
    "Explain why a trail may repeat vertices but may never repeat an edge.",
  ],
  examWeight: "medium",
  theory: [
    {
      id: "6.1-t1",
      kind: "intuition",
      title: "Walking every street exactly once",
      body:
        "Imagine a street sweeper who must drive down every street of a small town exactly once, without wasting a single trip. Or imagine a tourist who wants to cross every one of a city's bridges exactly once and come home. Both are questions about edges, not about vertices. The mathematical object is a trail: a route that follows edge after edge and never repeats an edge. The town is a multigraph because two places can be joined by several roads, and a road can even start and end at the same place.",
      bullets: [
        "The route is made of edges; the towns, junctions or crossings are vertices.",
        "Using an edge twice is forbidden, but passing through the same junction several times is allowed.",
        "Euler asked exactly this question for the seven bridges of Königsberg in 1736.",
      ],
    },
    {
      id: "6.1-t2",
      kind: "definition",
      title: "Multigraphs, loops, parallel edges and trails",
      body:
        "A multigraph allows more than one edge between the same two vertices, and allows an edge whose two ends are the same vertex. A loop is an edge from a vertex to itself. Two edges with the same endpoints are parallel edges and count as separate edges. A walk is any sequence of adjacent vertices; a trail is a walk with no repeated edge; a path is a walk with no repeated vertex; a circuit is a closed trail. An Euler trail uses every edge exactly once, and an Euler circuit is an Euler trail that returns to its starting vertex.",
      formal:
        "Multigraph: (V, E) where E is a multiset of unordered pairs, including pairs {u, u}.\nLoop: an edge {u, u}.\ndeg(v) = number of edge-ends incident with v, so a loop adds 2 and parallel edges add 1 each.\nTrail: a walk v0, e1, v1, e2, ..., ek, vk with e1, ..., ek pairwise distinct.\nEuler trail: a trail with {e1, ..., ek} = E.  Euler circuit: an Euler trail with v0 = vk.",
      bullets: [
        "A path is automatically a trail, because a walk with no repeated vertex cannot repeat an edge.",
        "A circuit is automatically a trail, and a closed trail is a circuit.",
        "A trail may repeat vertices; that freedom is exactly what makes Euler trails possible in multigraphs.",
      ],
      graph: loopAndParallel,
      graphCaption:
        "A multigraph on four vertices: two parallel A-B edges, a loop at C, and three ordinary edges B-C, C-D and D-A.",
    },
    {
      id: "6.1-t3",
      kind: "theorem",
      title: "The handshake lemma in a multigraph",
      body:
        "Counting edge-ends gives the same identity as for simple graphs, provided a loop is counted twice. Every ordinary edge gives one end to each of two vertices; every loop gives both of its ends to the same vertex. Summing the degrees therefore counts every edge-end once and every edge twice, which proves the identity.",
      formal:
        "Handshake lemma: in any multigraph G = (V, E),  sum over v in V of deg(v) = 2|E|.\nConsequently the number of vertices of odd degree is even.\nIn particular, a connected multigraph with an Euler trail has 0 or 2 vertices of odd degree, because the trail uses every edge once.",
      formula: "sum deg(v) = 2|E|",
      bullets: [
        "Each ordinary edge contributes 2 to the degree sum; each loop also contributes 2.",
        "Since the total is 2|E|, an even number, odd degrees must pair up.",
        "This parity fact is the engine behind the full Euler characterisation in level 6.2.",
      ],
    },
    {
      id: "6.1-t4",
      kind: "example",
      title: "Worked example: degrees and an Euler trail",
      body:
        "In the multigraph below, deg(A) = 3 because the two parallel edges A-B end at A and the edge D-A ends at A. Similarly deg(B) = 3, deg(C) = 4 (the loop at C contributes 2, and B-C and C-D contribute 1 each) and deg(D) = 2. Exactly two vertices, A and B, have odd degree, and the vertices of positive degree are connected, so an Euler trail exists and must start at A and finish at B.",
      formal:
        "A, B, C, C, D, A, B  uses  A-B, B-C, the loop at C, C-D, D-A and the second A-B edge.\nEvery one of the six edges occurs exactly once, so this is an Euler trail from A to B.",
      bullets: [
        "The loop at C forces two consecutive appearances of C in the vertex sequence.",
        "The two A-B edges are used one after the other at the beginning and the end, never twice.",
        "The sum of the degrees is 3 + 3 + 4 + 2 = 12 = 2 x 6, as the handshake lemma predicts.",
      ],
      graph: loopAndParallel,
      graphCaption:
        "Degrees: A = 3, B = 3, C = 4, D = 2. The trail A, B, C, C, D, A, B uses every edge exactly once.",
    },
    {
      id: "6.1-t5",
      kind: "example",
      title: "Worked example: an Euler circuit with a cut vertex",
      body:
        "The next figure is two triangles glued at the vertex A. All five degrees are even (deg(A) = 4 and every other vertex has degree 2), and the vertices of positive degree lie in one connected piece. So an Euler circuit exists. Trace it as A, B, C, A, D, E, A. Notice that the circuit passes through the cut vertex A several times: repeating a vertex is allowed in a circuit, because only edges are forbidden to repeat.",
      formal:
        "Euler circuit: A, B, C, A, D, E, A.\nEdges used: A-B, B-C, C-A, A-D, D-E, E-A.",
      bullets: [
        "A cut vertex does not stop an Euler circuit; it only forces the circuit to return to that vertex.",
        "Hamiltonian cycles, studied in level 6.3, are about vertices, and a cut vertex does rule those out.",
        "Starting anywhere in an Euler circuit and reordering the traversal produces another valid circuit.",
      ],
      graph: figureEight,
      graphCaption:
        "Two triangles sharing the cut vertex A. Every degree is even, so the graph has an Euler circuit.",
    },
    {
      id: "6.1-t6",
      kind: "misconception",
      title: "Four traps in Euler questions",
      body:
        "Most marks lost on this topic come from confusing the objects being counted, not from hard mathematics. Read every option and definition as a precise sentence.",
      bullets: [
        "Wrong: 'A trail cannot visit a vertex twice.' That is a path. Trails forbid repeated edges only.",
        "Wrong: 'A loop adds 1 to the degree.' A loop has both ends at the same vertex, so it adds 2.",
        "Wrong: 'Parallel edges are one edge with multiplicity.' They are distinct edges, each used separately.",
        "Wrong: 'An Euler circuit and an Euler trail are different things.' A circuit is a special trail, so an Euler circuit is also an Euler trail.",
      ],
    },
    {
      id: "6.1-t7",
      kind: "history",
      title: "Königsberg, 1736",
      body:
        "The city of Königsberg was divided by the river Pregel into four land masses joined by seven bridges. The citizens asked whether one could walk across all seven bridges exactly once and return to the start. Leonhard Euler analysed the problem by keeping only the land masses and the bridges between them, and proved that no such walk exists. In doing so he founded graph theory: he showed that the answer depends only on the parity of the number of bridges touching each land mass, not on the exact geometry of the city.",
      formal:
        "Euler's original conclusion: the seven-bridge multigraph has four vertices of odd degree, so it has neither an Euler circuit nor an Euler trail.",
      bullets: [
        "The historical problem is a multigraph because two land masses may be joined by two bridges.",
        "Euler's parity argument is the same argument used in level 6.2.",
        "The famous negative answer is an early example of a proof by necessary condition.",
      ],
    },
  ],
  understand: {
    checks: [
      {
        id: "6.1-k1",
        prompt: "During an Euler trail, which of the following may be repeated?",
        options: [
          { id: "a", text: "Vertices, but not edges." },
          { id: "b", text: "Edges, but not vertices." },
          { id: "c", text: "Both edges and vertices." },
          { id: "d", text: "Neither edges nor vertices." },
        ],
        correctId: "a",
        explanation:
          "An Euler trail must use every edge exactly once, so no edge may repeat. It may pass through the same vertex many times, for example when a loop is traversed or when the route returns to a junction.",
      },
      {
        id: "6.1-k2",
        prompt: "A loop is an edge from a vertex to itself. How much does one loop add to the degree of that vertex?",
        options: [
          { id: "a", text: "1" },
          { id: "b", text: "2" },
          { id: "c", text: "3" },
          { id: "d", text: "0" },
        ],
        correctId: "b",
        explanation:
          "Both ends of a loop are incident with the same vertex, so a loop contributes 2 to the degree. This keeps the handshake lemma true, since every loop still contributes 2 to the total degree sum.",
      },
      {
        id: "6.1-k3",
        prompt:
          "A connected multigraph has exactly two vertices of odd degree. Which statement is certain?",
        options: [
          { id: "a", text: "It has an Euler circuit but no Euler trail." },
          { id: "b", text: "It has an Euler trail that starts at one odd vertex and ends at the other." },
          { id: "c", text: "It has neither an Euler circuit nor an Euler trail." },
          { id: "d", text: "Every vertex must have even degree." },
        ],
        correctId: "b",
        explanation:
          "The two odd vertices must be the endpoints of any Euler trail, and the characterisation theorem in level 6.2 guarantees that such a trail exists. There is no Euler circuit because a circuit would make every degree even.",
      },
    ],
    demo: {
      kind: "euler-tour",
      graph: figureEight,
      caption:
        "The engine finds an Euler circuit of the figure-eight graph: every degree is even, so a closed trail covers all six edges.",
    },
  },
  labs: [
    {
      id: "6.1-lab1",
      title: "Walk every edge of the multigraph exactly once",
      mission:
        "This multigraph has exactly two odd-degree vertices. Trace an Euler trail that uses all six edges exactly once, including both parallel A-B edges and the loop at C. Start at A and finish at B.",
      mechanic: "trace",
      graph: loopAndParallel,
      params: { validationKind: "trace-euler", requireCircuit: false },
      referenceSolution: { sequence: ["A", "B", "C", "C", "D", "A", "B"] },
      hints: [
        "Count the odd vertices first: the trail must start at one of them and end at the other.",
        "The loop at C forces you to write C twice in a row, because traversing a loop returns to the same vertex.",
        "One valid route is A-B, then B-C, then the loop at C, then C-D, then D-A, then the last A-B edge.",
      ],
      explanation:
        "The degrees are A = 3, B = 3, C = 4, D = 2. The odd vertices A and B must be the trail's endpoints. The sequence A, B, C, C, D, A, B uses the two parallel A-B edges as distinct edges and uses the loop at C, so all six edges appear exactly once.",
      difficulty: "easy",
    },
    {
      id: "6.1-lab2",
      title: "Close the circuit in the figure-eight graph",
      mission:
        "The figure-eight graph has only even degrees and is connected on its vertices of positive degree. Trace an Euler circuit that begins and ends at A and uses every edge exactly once.",
      mechanic: "trace",
      graph: figureEight,
      params: { validationKind: "trace-euler", requireCircuit: true },
      referenceSolution: { sequence: ["A", "B", "C", "A", "D", "E", "A"] },
      hints: [
        "Because every degree is even, the circuit may start anywhere; begin at A.",
        "Walk around one triangle first and come back to A.",
        "Then walk around the other triangle: A-B-C-A-D-E-A covers all six edges.",
      ],
      explanation:
        "An Euler circuit must return to its start and use all six edges. The sequence A, B, C, A, D, E, A traverses the first triangle, returns to the cut vertex A, then traverses the second triangle and closes. The repeated vertex A is allowed; repeated edges are not.",
      difficulty: "easy",
    },
  ],
  practice: [
    {
      id: "6.1-p1",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "beginner",
      type: "mcq",
      prompt: "Which statement correctly distinguishes a trail from a walk?",
      options: [
        { id: "a", text: "A trail is a walk that does not repeat any edge." },
        {
          id: "b",
          text: "A trail is a walk that does not repeat any vertex.",
          whyWrong: "A walk with no repeated vertex is a path, not a trail.",
        },
        {
          id: "c",
          text: "A trail must return to its starting vertex.",
          whyWrong: "That describes a closed trail, often called a circuit; a trail need not be closed.",
        },
        {
          id: "d",
          text: "A trail must use every edge of the graph.",
          whyWrong: "That is an Euler trail; an ordinary trail may use as few edges as it likes.",
        },
      ],
      answer: "a",
      marks: 2,
      hint: "Trails constrain edges, paths constrain vertices.",
      solution:
        "A walk is any sequence of adjacent vertices. A trail is a walk with no repeated edge. A path is an even stricter walk with no repeated vertex, and a circuit is a closed trail. Therefore the defining restriction for a trail is on edges only.",
      reasoning: [
        "Recall the definition of a walk: any consecutive sequence of adjacent vertices.",
        "A trail forbids repeated edges, while allowing repeated vertices.",
        "The other options describe a path, a circuit and an Euler trail respectively.",
      ],
      theorem: "Definition: a trail is an edge-simple walk.",
      commonMistake: "Confusing a trail with a path, which forbids repeated vertices.",
    },
    {
      id: "6.1-p2",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "easy",
      type: "numeric",
      prompt: "The multigraph shown has a loop at C. Enter the degree of vertex C.",
      graph: loopAndParallel,
      graphCaption: "Two parallel A-B edges, B-C, C-D, D-A and a loop at C.",
      answer: 4,
      marks: 2,
      hint: "The loop contributes 2, and the two ordinary edges incident with C contribute 1 each.",
      solution:
        "Vertex C is incident with the ordinary edge B-C, the ordinary edge C-D, and the loop at C. The loop counts twice, so deg(C) = 1 + 1 + 2 = 4.",
      reasoning: [
        "List every edge-end at C: B-C, C-D and both ends of the loop at C.",
        "The loop contributes 2 because both of its ends are at C.",
        "deg(C) = 1 + 1 + 2 = 4.",
      ],
      theorem: "Degree convention: a loop adds 2 to the degree of its vertex.",
      commonMistake: "Counting the loop as a single edge and answering 3.",
      verify: { kind: "degree", vertex: "C", expected: 4 },
    },
    {
      id: "6.1-p3",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "easy",
      type: "truefalse",
      prompt:
        "The multigraph shown, with three parallel edges between A and B, has an Euler trail but no Euler circuit.",
      graph: parallelTriple,
      graphCaption: "Three distinct parallel edges between A and B.",
      options: [
        { id: "true", text: "True" },
        {
          id: "false",
          text: "False",
          whyWrong: "Both degrees are 3, which is odd, so a circuit is impossible but a trail exists.",
        },
      ],
      answer: true,
      marks: 2,
      hint: "Compute both degrees and count the odd ones.",
      solution:
        "The three parallel edges are distinct edges. Each contributes 1 to deg(A) and 1 to deg(B), so deg(A) = deg(B) = 3 and both are odd. There are exactly two odd-degree vertices, so an Euler trail exists from A to B, but no Euler circuit exists because a circuit requires every degree to be even.",
      reasoning: [
        "The three edges are distinct, so deg(A) = deg(B) = 3.",
        "Two odd vertices means an Euler trail exists and has those vertices as endpoints.",
        "A circuit needs every degree even, so no Euler circuit exists.",
      ],
      theorem: "An Euler circuit needs all degrees even; two odd vertices give an Euler trail only.",
      commonMistake: "Treating the three parallel edges as one edge and concluding that the degrees are 1.",
      verify: { kind: "euler", circuit: false, path: true },
    },
    {
      id: "6.1-p4",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "easy",
      type: "mcq",
      prompt: "Which statement about the multigraph shown is true?",
      graph: figureEight,
      graphCaption: "Two triangles sharing the cut vertex A.",
      options: [
        {
          id: "a",
          text: "It has an Euler circuit because every degree is even and the vertices of positive degree are connected.",
        },
        {
          id: "b",
          text: "It has no Euler circuit because A is a cut vertex.",
          whyWrong: "Cut vertices do not prevent Euler circuits; only disconnected positive-degree vertices or odd degrees do.",
        },
        {
          id: "c",
          text: "It has an Euler trail but not an Euler circuit, because deg(A) = 4.",
          whyWrong: "deg(A) = 4 is even, and every other degree is 2, so all degrees are even and a circuit does exist.",
        },
        {
          id: "d",
          text: "It has no Euler trail because it is not a single cycle.",
          whyWrong: "A graph does not need to be a cycle to have an Euler trail.",
        },
      ],
      answer: "a",
      marks: 2,
      hint: "Compute every degree first, then check connectivity of the vertices of positive degree.",
      solution:
        "The degrees are deg(A) = 4 and deg(B) = deg(C) = deg(D) = deg(E) = 2, so all degrees are even. The vertices of positive degree form one connected piece, so an Euler circuit exists: A, B, C, A, D, E, A. The cut vertex A is revisited legitimately because only edges may not repeat.",
      reasoning: [
        "Every degree is even: 4 at A and 2 elsewhere.",
        "All vertices lie in one connected component.",
        "By the Euler circuit criterion, an Euler circuit exists.",
      ],
      theorem: "A connected multigraph with every degree even has an Euler circuit.",
      commonMistake: "Thinking that a cut vertex forbids an Euler circuit.",
      verify: { kind: "euler", circuit: true, path: true },
    },
    {
      id: "6.1-p5",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "intermediate",
      type: "numeric",
      prompt:
        "The multigraph shown has an Euler trail. How many vertex entries does the vertex sequence of any such trail contain? Count the starting vertex and the finishing vertex.",
      graph: loopAndParallel,
      graphCaption: "Six edges, one of them a loop at C.",
      answer: 7,
      marks: 3,
      hint: "Each edge contributes exactly one step of the sequence.",
      solution:
        "Every step of a trail follows exactly one edge, and the trail must use all six edges. A sequence of 6 steps visits 7 vertices when the starting vertex is counted, even though the loop at C produces two consecutive C entries. The reference trail A, B, C, C, D, A, B therefore has 7 entries.",
      reasoning: [
        "The trail must use all 6 edges, one step per edge.",
        "A walk with k edges has k + 1 vertex entries.",
        "Here k = 6, so the sequence has 7 entries.",
      ],
      theorem: "A walk with k edges has k + 1 vertex entries.",
      commonMistake: "Answering 6 by forgetting either the starting vertex or the extra C produced by the loop.",
    },
    {
      id: "6.1-p6",
      levelId: "6.1",
      chapter: "ch6",
      phase: "practice",
      topic: "6.1",
      difficulty: "intermediate",
      type: "mcq",
      prompt: "Which of these vertex sequences is a valid Euler trail in the multigraph shown?",
      graph: loopAndParallel,
      graphCaption: "Two parallel A-B edges, B-C, C-D, D-A and a loop at C.",
      options: [
        { id: "a", text: "A, B, C, C, D, A, B" },
        {
          id: "b",
          text: "A, B, C, D, A, B",
          whyWrong: "This uses only five edges and never traverses the loop at C.",
        },
        {
          id: "c",
          text: "A, B, A, C, D, A, B",
          whyWrong: "There is no edge from A to C, so this sequence is not even a walk.",
        },
        {
          id: "d",
          text: "A, B, C, C, D, A",
          whyWrong: "This uses six edges but ends at A and leaves one A-B edge unused, so it is not an Euler trail.",
        },
      ],
      answer: "a",
      marks: 3,
      hint: "Check that all six edges appear exactly once, including both parallel A-B edges.",
      solution:
        "The sequence A, B, C, C, D, A, B uses A-B (first parallel edge), B-C, the loop at C, C-D, D-A and A-B (second parallel edge). All six edges appear exactly once, so it is an Euler trail from A to B. Each other option either misses the loop, uses a non-edge, or misses a parallel edge.",
      reasoning: [
        "Check each consecutive pair against the edge list.",
        "The loop at C gives the step C to C.",
        "All six edges are used exactly once, and the endpoints A and B are the odd-degree vertices.",
      ],
      theorem: "Euler trail: a trail that uses every edge exactly once.",
      commonMistake: "Counting the two A-B parallel edges as a single edge.",
      verify: { kind: "euler", circuit: false, path: true },
    },
  ],
  challenge: [
    {
      id: "6.1-c1",
      levelId: "6.1",
      chapter: "ch6",
      phase: "challenge",
      topic: "6.1",
      difficulty: "advanced",
      type: "proof",
      prompt:
        "Let G be a multigraph in which parallel edges count separately and each loop contributes 2 to the degree of its vertex. Prove that the number of vertices of odd degree is even.",
      answer: "rubric",
      marks: 5,
      hint: "Count all edge-ends in two different ways and use the fact that 2|E| is even.",
      solution:
        "Let n_odd be the number of vertices of odd degree. By the handshake lemma, the sum of all degrees equals 2|E|, because every ordinary edge contributes one end to each of its two endpoints and every loop contributes both of its ends to the same vertex. Split the degree sum into the even-degree vertices and the odd-degree vertices. The even part is a sum of even numbers and is even. The odd part is a sum of n_odd odd numbers, so its parity is the parity of n_odd. The total 2|E| is even, so the odd part is even, which forces n_odd to be even.",
      reasoning: [
        "Apply the handshake lemma: the total degree sum equals 2|E|, counting loops twice.",
        "Split the sum into contributions from even-degree vertices and odd-degree vertices.",
        "The even-degree contribution is even, and 2|E| is even, so the odd-degree contribution is even.",
        "A sum of n_odd odd numbers is even exactly when n_odd is even.",
      ],
      theorem: "Handshake lemma: sum of degrees = 2|E|.",
      commonMistake: "Forgetting that loops are counted twice, or assuming the degree sum is |E|.",
      proofRubric: [
        { criterion: "States and applies the handshake lemma with loops counted twice.", marks: 2 },
        { criterion: "Splits the degree sum into even and odd degree vertices.", marks: 1 },
        { criterion: "Argues that the odd part must be even because the total is even.", marks: 1 },
        { criterion: "Concludes that the number of odd-degree vertices is even.", marks: 1 },
      ],
    },
    {
      id: "6.1-c2",
      levelId: "6.1",
      chapter: "ch6",
      phase: "challenge",
      topic: "6.1",
      difficulty: "advanced",
      type: "numeric",
      prompt:
        "A connected multigraph has 9 edges, one loop and an Euler circuit. Enter the sum of the degrees of all its vertices.",
      answer: 18,
      marks: 4,
      hint: "The handshake lemma does not depend on how the edges are arranged.",
      solution:
        "By the handshake lemma, the degree sum equals 2|E| = 2 x 9 = 18. A loop contributes 2 to the degree of its vertex, exactly as the handshake lemma requires, so the presence of the loop changes which vertex carries the degree but not the total. The Euler circuit hypothesis is consistent with the total being even and is not needed for the computation.",
      reasoning: [
        "The degree sum counts every edge-end exactly once.",
        "Each of the 9 edges, including the loop, has two ends, so the sum is 2 x 9 = 18.",
        "No vertex degrees need to be known individually.",
      ],
      theorem: "Handshake lemma: sum of degrees = 2|E|.",
      commonMistake: "Adding only 1 for the loop in the total, or thinking the loop is a vertex of degree 1.",
    },
    {
      id: "6.1-c3",
      levelId: "6.1",
      chapter: "ch6",
      phase: "challenge",
      topic: "6.1",
      difficulty: "advanced",
      type: "mcq",
      prompt:
        "Every vertex of the multigraph shown has even degree, yet it has no Euler circuit. What is the correct explanation?",
      graph: disconnectedTriangles,
      graphCaption: "Two disjoint triangles, each with six vertices of degree 2 in total.",
      options: [
        {
          id: "a",
          text: "The vertices of positive degree do not lie in one connected component.",
        },
        {
          id: "b",
          text: "Some vertices have odd degree.",
          whyWrong: "Every vertex has degree 2, which is even.",
        },
        {
          id: "c",
          text: "It contains a vertex of degree 4.",
          whyWrong: "No vertex has degree 4; all six vertices have degree 2.",
        },
        {
          id: "d",
          text: "An Euler circuit requires a triangle, and two triangles are too many.",
          whyWrong: "Triangles are irrelevant; an Euler circuit can exist in a graph with no triangle at all.",
        },
      ],
      answer: "a",
      marks: 4,
      hint: "The even-degree condition is not enough on its own; one more hypothesis is missing.",
      solution:
        "The graph has two connected components, the two triangles, and all of their vertices have positive degree. A closed trail that uses every edge could not jump from one triangle to the other, so no Euler circuit exists. The missing hypothesis is connectedness on the vertices of positive degree.",
      reasoning: [
        "The degree sum condition is satisfied: all six degrees equal 2.",
        "The vertices of positive degree form two separate components.",
        "A trail cannot move between components, so it cannot cover all edges.",
      ],
      theorem: "Euler circuit criterion includes connectedness on the vertices of positive degree.",
      commonMistake: "Checking only even degrees and forgetting the connectedness hypothesis.",
      verify: { kind: "euler", circuit: false, path: false },
    },
    {
      id: "6.1-c4",
      levelId: "6.1",
      chapter: "ch6",
      phase: "challenge",
      topic: "6.1",
      difficulty: "expert",
      type: "proof",
      prompt:
        "Let T be a trail in a multigraph G, and let H be the subgraph consisting of exactly the edges of T and all vertices of G. Prove that if T is closed then H has no vertices of odd degree, and if T is open then H has exactly two vertices of odd degree, namely the endpoints of T.",
      answer: "rubric",
      marks: 5,
      hint: "Follow the trail from one end: each internal visit uses two edge-ends, and an endpoint uses one.",
      solution:
        "Orient the discussion along the trail. Every time the trail passes through a vertex without starting or finishing there, it enters along one edge of T and leaves along another, giving that vertex two edge-ends from T. If the trail is closed, the starting vertex is also an internal pass: the trail leaves it at the start and returns to it at the end, again giving two edge-ends. Hence every vertex receives an even number of edge-ends from T and has even degree in H. If the trail is open, the remaining two ends are at the start u and the end v, so u and v have odd degree in H and every other vertex has even degree in H. Because the edges of T are distinct, the counts are exact.",
      reasoning: [
        "Walk along T and count the ends of T-edges at each vertex.",
        "Each internal occurrence contributes one entering end and one leaving end, so an even count.",
        "For a closed trail the start equals the finish, so the start is also internally balanced.",
        "For an open trail, only the two endpoints contribute a single unpaired end.",
      ],
      theorem: "Parity argument for trails: internal visits contribute even degrees.",
      commonMistake: "Forgetting that the first and last vertex of a closed trail coincide and together contribute two ends.",
      proofRubric: [
        { criterion: "Counts edge-ends of T at a vertex and treats internal visits correctly.", marks: 2 },
        { criterion: "Handles the closed case by matching the start and finish.", marks: 2 },
        { criterion: "Concludes the open case has exactly the two endpoints of odd degree.", marks: 1 },
      ],
    },
  ],
  exam: {
    durationMin: 12,
    passPercent: 70,
    questions: [
      {
        id: "6.1-e1",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "easy",
        type: "mcq",
        prompt: "In a multigraph, how much does one loop add to the degree of its vertex?",
        options: [
          { id: "a", text: "0" },
          { id: "b", text: "1" },
          { id: "c", text: "2" },
          {
            id: "d",
            text: "It depends on the number of vertices.",
            whyWrong: "The loop has both ends at the same vertex regardless of how many vertices exist, so it always adds 2.",
          },
        ],
        answer: "c",
        marks: 2,
        hint: "Count the two ends of the loop separately.",
        solution:
          "A loop is incident with its vertex twice, once at each end. Hence it contributes 2 to the degree, which keeps the handshake lemma true.",
        reasoning: [
          "An edge contributes one to the degree of each of its two ends.",
          "A loop has both ends at the same vertex.",
          "So the same vertex receives 1 + 1 = 2.",
        ],
        theorem: "Degree convention: a loop adds 2.",
        commonMistake: "Counting a loop as a single edge-end.",
      },
      {
        id: "6.1-e2",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "easy",
        type: "truefalse",
        prompt: "Every Euler circuit is also an Euler trail.",
        options: [
          { id: "true", text: "True" },
          {
            id: "false",
            text: "False",
            whyWrong: "An Euler circuit is a closed Euler trail, so it satisfies every requirement of an Euler trail.",
          },
        ],
        answer: true,
        marks: 2,
        hint: "Compare the definitions: a circuit is a special kind of trail.",
        solution:
          "True. An Euler trail is a trail that uses every edge exactly once. An Euler circuit is an Euler trail with the extra property that it starts and ends at the same vertex. Adding a property cannot remove the trail requirement, so every Euler circuit is an Euler trail.",
        reasoning: [
          "An Euler trail uses every edge exactly once.",
          "An Euler circuit does the same and additionally closes.",
          "Hence the set of Euler circuits is contained in the set of Euler trails.",
        ],
        theorem: "Definition: an Euler circuit is a closed Euler trail.",
        commonMistake: "Treating 'circuit' and 'trail' as disjoint categories.",
      },
      {
        id: "6.1-e3",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "intermediate",
        type: "numeric",
        prompt: "The multigraph shown has how many vertices of odd degree?",
        graph: loopAndParallel,
        graphCaption: "Two parallel A-B edges, B-C, C-D, D-A and a loop at C.",
        answer: 2,
        marks: 3,
        hint: "Compute all four degrees, remembering the loop.",
        solution:
          "deg(A) = 3 (two A-B edges and D-A), deg(B) = 3 (two A-B edges and B-C), deg(C) = 4 (B-C, C-D and the loop), deg(D) = 2 (C-D and D-A). The odd-degree vertices are A and B, so there are exactly 2.",
        reasoning: [
          "List the edge-ends at each vertex, counting the loop twice.",
          "The degrees are 3, 3, 4 and 2.",
          "Exactly A and B have odd degree, so the answer is 2.",
        ],
        theorem: "Degree convention and handshake lemma.",
        commonMistake: "Counting the loop once, which would make C odd and give three odd vertices.",
      },
      {
        id: "6.1-e4",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "intermediate",
        type: "mcq",
        prompt: "Which statement about the graph shown is true?",
        graph: starK13,
        graphCaption: "The star K1,3: a centre H joined to three leaves.",
        options: [
          {
            id: "a",
            text: "It has no Euler trail because four vertices have odd degree.",
          },
          {
            id: "b",
            text: "It has an Euler trail from H to one leaf.",
            whyWrong: "That trail would leave two leaves unused; a trail from H to a leaf uses at most two of the three leaf edges.",
          },
          {
            id: "c",
            text: "It has an Euler circuit because it is connected.",
            whyWrong: "Connectedness is not enough: deg(H) = 3 and every leaf has degree 1, so the degrees are not all even.",
          },
          {
            id: "d",
            text: "It has an Euler trail from one leaf to another leaf.",
            whyWrong: "The centre H would have degree 3 in the trail, which is impossible for an internal vertex of a trail.",
          },
        ],
        answer: "a",
        marks: 3,
        hint: "Count odd-degree vertices: a trail can have at most two.",
        solution:
          "The centre H has degree 3 and each of the three leaves has degree 1, so all four vertices have odd degree. An Euler trail has either 0 or 2 odd-degree vertices, never 4, so no Euler trail exists. An Euler circuit would need all degrees even, so it also fails.",
        reasoning: [
          "Compute the degrees: 3, 1, 1, 1.",
          "There are four odd-degree vertices.",
          "An Euler trail requires 0 or 2 odd vertices, so no trail exists.",
        ],
        theorem: "Euler trail parity condition: 0 or 2 odd-degree vertices.",
        commonMistake: "Assuming connectedness alone guarantees an Euler trail.",
        verify: { kind: "euler", circuit: false, path: false },
      },
      {
        id: "6.1-e5",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "intermediate",
        type: "numeric",
        prompt:
          "A connected multigraph has 12 edges and exactly two vertices of odd degree. How many vertex entries does the vertex sequence of any Euler trail contain? Count the start and the finish.",
        answer: 13,
        marks: 3,
        hint: "The trail has one step per edge.",
        solution:
          "The Euler trail must use all 12 edges exactly once, so its vertex sequence has 12 steps and therefore 12 + 1 = 13 vertex entries. The two odd-degree vertices are the first and last entries.",
        reasoning: [
          "An Euler trail uses every edge once, so it has 12 steps.",
          "A walk with k steps has k + 1 vertex entries.",
          "12 + 1 = 13.",
        ],
        theorem: "A walk with k edges has k + 1 vertex entries.",
        commonMistake: "Answering 12 by counting steps instead of vertices.",
      },
      {
        id: "6.1-e6",
        levelId: "6.1",
        chapter: "ch6",
        phase: "exam",
        topic: "6.1",
        difficulty: "easy",
        type: "short",
        prompt:
          "Euler's 1736 bridge problem is named after a Prussian city. Give the city's name.",
        answer: "Königsberg",
        acceptableAnswers: [
          "königsberg",
          "konigsberg",
          "koenigsberg",
          "königsberg",
          "the city of königsberg",
          "konigsberg (now kaliningrad)",
        ],
        marks: 2,
        hint: "The city lies on the river Pregel and is now called Kaliningrad.",
        solution:
          "The city is Königsberg, now Kaliningrad. Its seven bridges across the river Pregel, joining four land masses, led Euler to the first theorem about trails that use every edge exactly once.",
        reasoning: [
          "Recall the historical setting of Euler's 1736 paper.",
          "The city was Königsberg, on the river Pregel.",
          "The resulting multigraph had four odd-degree vertices, so no Euler walk existed.",
        ],
        theorem: "Euler's solution of the Königsberg bridge problem (1736).",
        commonMistake: "Naming a different European city associated with graph theory, such as Göttingen.",
      },
    ],
  },
  revision: ["6.2", "6.3"],
};
