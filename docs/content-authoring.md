# Content authoring guide — Graph Theory: The Final Quest

This document is the contract for every curriculum content file. The game is an
examination-preparation tool: mathematical accuracy and full explanations are
more important than the number of questions.

## 1. File layout

```
src/content/quest/
  graphs.ts                  shared graph helpers + named sample graphs
  chapter4/
    index.ts                 exports CHAPTER_4
    level41.ts               exports LEVEL_4_1  (reference exemplar)
    level42.ts               exports LEVEL_4_2
    ...
    boss4.ts                 exports BOSS_4
  chapter5/index.ts          exports CHAPTER_5
  chapter6/index.ts          exports CHAPTER_6
  chapter7/index.ts          exports CHAPTER_7
  final/index.ts             exports FINAL_EXAM
```

A chapter module exports one `Chapter` object. A boss exports one `Boss`.
Content files must not modify shared engine files.

## 2. Authoring rules

1. **Never invent a theorem.** State the exact hypotheses. If a statement has
   an exception, name it.
2. Every question needs all fields: `answer`, `marks`, `hint`, `solution`,
   `reasoning` (at least two ordered steps), `theorem`, `commonMistake`.
3. Every MCQ must have exactly one correct option. Every incorrect option needs
   a specific `whyWrong` explanation (not "incorrect").
4. Numeric answers are integers unless the prompt explicitly allows otherwise.
   `answer` is a number.
5. `short` answers need `acceptableAnswers` with spelling/format variants.
6. `proof` answers need `proofRubric` whose marks sum to `marks`; `answer` is
   the string `"rubric"`.
7. Questions must match the phase:
   - `practice`: 2–3 marks, beginner/easy/intermediate.
   - `challenge`: 3–6 marks, advanced/expert, multi-step or proof.
   - `exam`: 2–6 marks, mixed, no hints shown by the UI, strict marking.
8. Difficulty must rise across a level: practice starts beginner/easy and ends
   intermediate; challenge is advanced/expert; exam mixes intermediate and
   advanced.
9. Vary question types. Each level must contain at least one MCQ, one numeric or
   short-answer question, and one true/false or proof question.
10. Use Unicode mathematics directly: χ(G), Δ(G), ω(G), α(G), ≤, ≥, ∈, ∅, →,
    ⇒, ⟺. Do not embed LaTeX.
11. Never use emoji. The repository check rejects them.
12. A question's `graph` must use coordinates in the 760 × 460 playfield range.
    Reuse the helpers in `graphs.ts` (`v`, `e`, `g`, `cycleGraph`, …) or define
    local graphs consistently.
13. Add `verify` to every question whose answer can be recomputed from its
    graph. The test suite recomputes it and fails on a mismatch:
    - `{ kind: "chromatic", expected }`
    - `{ kind: "greedy-colors", order, expected }`
    - `{ kind: "euler", circuit, path }`
    - `{ kind: "hamiltonian", cycle, path }`
    - `{ kind: "matching-size", expected }`
    - `{ kind: "bipartite", expected }`
    - `{ kind: "degree" | "in-degree" | "out-degree", vertex, expected }`
    - `{ kind: "scc-count", expected }`
    - `{ kind: "tournament-path" }`
14. Do not duplicate a question across levels. Boss questions must be new; they
    may combine topics.
15. British spelling in prose ("colouring"), standard notation in formulas.

## 3. Ids

- Level id: `"4.1"`, `"4.2"`, … `"7.4"`.
- Question ids: `"4.1-p1"`, `"4.1-c1"`, `"4.1-e1"`; boss: `"boss-4-q1"`;
  final: `"final-q1"`.
- Theory section id: `"4.1-t1"`. Idea check id: `"4.1-c1"` is reserved for
  checks — use `"4.1-k1"` for idea checks to avoid clashing with challenge ids.
- Lab id: `"4.1-lab1"`.
- Topic tag: use the level id (`"4.1"`).

## 4. Supported interactive lab tasks

`LabTask` fields:

```ts
{
  id, title, mission, mechanic, graph, params, referenceSolution, hints,
  explanation, difficulty
}
```

The reference solution is executed by the test suite through
`validateLevelAnswer(mechanic, { graph, params, referenceSolution }, referenceSolution)`.
Only use the shapes below.

### 4.1 Vertex colouring

```ts
mechanic: "assign"
params: { validationKind: "assign-vertex-coloring", maxColors?: number,
          requireChromaticNumber?: boolean, paletteSize: number }
referenceSolution: { assignments: { [vertexId]: colorIndex } } // colors start at 0
```

`maxColors` is a hard upper bound. `requireChromaticNumber: true` requires the
colour count to equal χ(G). `paletteSize` must be at most 4 (the UI exposes four
swatches).

### 4.2 Edge colouring

```ts
mechanic: "assign"
params: { validationKind: "assign-edge-coloring", maxColors, paletteSize,
          colorEdges: true }
referenceSolution: { assignments: { [edgeId]: colorIndex } }
```

### 4.3 Predict the chromatic number

```ts
mechanic: "predict"
params: { validationKind: "predict-chromatic", inputLabel: "χ(G)" }
referenceSolution: { numericAnswer: number }
```

### 4.4 Bipartite two-colouring

```ts
mechanic: "assign"
params: { validationKind: "assign-bipartite", paletteSize: 2 }
referenceSolution: { assignments: { [vertexId]: 0 | 1 } }
```

Non-bipartite detection:

```ts
mechanic: "predict"
params: { validationKind: "assign-bipartite", expectNonBipartite: true,
          boolOptions: ["Bipartite", "Not bipartite"] }
referenceSolution: { boolAnswer: false }
```

### 4.5 Maximum matching

```ts
mechanic: "pick-edges"
params: { validationKind: "pick-max-matching" }
referenceSolution: { selectedEdges: [edgeId, ...] } // any maximum matching
```

### 4.6 Hall violator

```ts
mechanic: "pick-edges"
params: { validationKind: "pick-hall-violator", leftVertices: [ids] }
referenceSolution: { selectedVertices: [ids] } // a subset with |N(S)| < |S|
```

### 4.7 Euler trail / circuit

```ts
mechanic: "trace"
params: { validationKind: "trace-euler", requireCircuit: boolean }
referenceSolution: { sequence: [vertexId, ...] } // every edge exactly once
```

Impossibility:

```ts
mechanic: "trace"
params: { validationKind: "trace-euler", expectImpossible: true,
          boolOptions: ["Possible", "Impossible"] }
referenceSolution: { boolAnswer: false }
```

### 4.8 Predict Euler type

```ts
mechanic: "predict"
params: { validationKind: "predict-euler",
          choices: [{ id: "circuit", label: "Euler circuit" },
                    { id: "path", label: "Euler trail only" },
                    { id: "neither", label: "Neither" }] }
referenceSolution: { choiceAnswer: "circuit" | "path" | "neither" }
```

### 4.9 Hamiltonian route

```ts
mechanic: "trace"
params: { validationKind: "trace-hamiltonian", requireCycle: boolean }
referenceSolution: { sequence: [vertexId, ...] } // visit every vertex once
```

### 4.10 Directed degree totals

```ts
mechanic: "select-count"
params: { validationKind: "select-directed-balance", inputLabel: "Total in-degree" }
referenceSolution: { numericAnswer: number } // equals |E|
```

### 4.11 Directed cycle / DAG

```ts
mechanic: "predict"
params: { validationKind: "select-directed-cycle",
          boolOptions: ["Has a directed cycle", "Is a DAG"] }
referenceSolution: { boolAnswer: false } // DAG
// or to pick the cycle vertices:
referenceSolution: { selectedVertices: [ids on a directed cycle] }
```

### 4.12 Topological order

```ts
mechanic: "traverse"
params: { validationKind: "order-topological" }
referenceSolution: { sequence: [vertexId, ...] }
```

### 4.13 Strongly connected components

```ts
mechanic: "predict"
params: { validationKind: "select-scc", inputLabel: "Number of SCCs" }
referenceSolution: { numericAnswer: number }
```

### 4.14 Greedy colouring order comparison

```ts
mechanic: "compare"
params: { validationKind: "compare-greedy-coloring",
          goodOrder: [ids], badOrder: [ids],
          choices: [{ id: "good", label: "Order A" },
                    { id: "bad", label: "Order B" }] }
referenceSolution: { choiceAnswer: "good" }
```

## 5. Level skeleton

```ts
export const LEVEL_5_2: Level = {
  id: "5.2",
  chapter: "ch5",
  index: 2,
  title: "Matchings",
  subtitle: "…",
  objectives: ["…", "…", "…"],
  examWeight: "high",
  theory: [ /* 5–8 sections covering intuition, definitions, theorem, proof/why,
              worked example, misconception */ ],
  understand: {
    checks: [ /* 2–3 idea checks */ ],
    demo: { kind: "matching", graph: someGraph, caption: "…" }, // optional
  },
  labs: [ /* 1–2 lab tasks */ ],
  practice: [ /* 6 questions */ ],
  challenge: [ /* 3–4 questions */ ],
  exam: { durationMin: 12, passPercent: 70, questions: [ /* 5–6 questions */ ] },
  revision: ["5.1", "5.3"],
};
```

Theory sections must include, at minimum:

- an intuition section in plain English;
- a formal definition or theorem with exact notation;
- a worked example with a graph;
- a misconception/warning section.

For proofs, either give a complete proof (preferred for the course's theorems) or
a clearly-labelled proof outline. Never claim an outline is a complete proof.

## 6. Boss skeleton

```ts
export const BOSS_5: Boss = {
  id: "boss-5",
  chapter: "ch5",
  title: "Boss Fight — Matchings and Hall's Theorem",
  brief: "…",
  durationMin: 30,
  passPercent: 75,
  questions: [ /* 10 questions, phase "boss", mixed difficulty, every topic */ ],
};
```

Boss questions are new (not copied from levels) and must include at least one
proof question and at least one graph-analysis question.

## 7. Chapter 7.4 interpretation

The syllabus says "Two Properties of Tournaments" without naming them. Course
material was not supplied. The implementation therefore teaches the two standard
theorems and explicitly labels the interpretation for the student to verify:

1. **Rédei's Theorem**: every tournament has a directed Hamiltonian path.
2. **Camion's Theorem**: a tournament has a directed Hamiltonian cycle if and
   only if it is strongly connected.

Additional standard results (transitive tournaments are exactly the acyclic
tournaments; a transitive tournament has a unique topological order; score
sequences obey Landau's conditions) may be taught as supporting material, but the
two named properties above are the primary examinable pair. Keep this flag in the
theory text.
