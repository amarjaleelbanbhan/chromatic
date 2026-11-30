# Chromatic v2.0 — Completion, Bug-Fix & Verification Report

**Date:** 2026-11-30  
**Scope:** Entire repository (`src/`, `tests/`, `scripts/`, configuration, docs)  
**Result:** Fully functional, tested, production-buildable local-first application. All known actionable defects found in this audit are fixed.

---

## 1. Executive summary

The existing project already had a strong architecture, green unit tests, and a successful build. This pass focused on the gaps those checks could not see:

- real browser behaviour (hydration, keyboard, mobile layout, dialogs, 404s);
- every state-machine path that produces a submission;
- validator trust boundaries and bypasses;
- infinite-loop / freeze risks in pure algorithms;
- challenge variants whose changed rules were not visible to the player.

All 66 levels (132 variants) still accept their reference solutions. The suite grew from **99 to 129 tests**. The production build now prerenders **86 pages** (66 levels + 11 worlds + 9 app routes), returns real 404s for unknown level/world URLs, and was exercised end-to-end in Chrome: solving `red-1`, entering its challenge, completing it, earning 3 stars, and reloading with persisted progress.

---

## 2. Verification snapshot

| Gate | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 warnings/errors) |
| Tests | `npm test` | **PASS** — 7 files, **129 tests** |
| Slop/dead-code scan | `npm run check:slop` | **PASS** (90 `src/` files) |
| Production build | `npm run build` | **PASS** — 86 static/SSG pages |
| Browser routes | Chrome 1280/360/390/768/1024 | **200** for all real routes; **404** for unknown ones |
| End-to-end flow | Chrome | `red-1` main → discovery → challenge → reward → reload **PASS** |
| Hydration | Seeded progress + dev server | **No hydration errors** |
| Horizontal overflow | 360/390/768/1024/1280 px | **None** |
| Console errors | Real routes | **None** |

Dependency production audit (`npm audit --omit=dev`): **2 findings**, both transitive `postcss` advisories inside Next.js 15 (`next` bundles its own `postcss`). The advertised fix is a breaking Next.js 16 upgrade; this app does not process untrusted CSS/source maps. Documented, not force-upgraded.

---

## 3. Critical and high-impact fixes

### 3.1 Hydration mismatch for returning players
`useProgressStore` is persisted to `localStorage`. Zustand rehydrated synchronously during client render while the server used empty state, so React regenerated the tree (dev error: "Hydration failed because the server rendered text didn't match").  
**Fix:** `skipHydration: true` in `src/lib/progress/store.ts`; `AppShell` rehydrates in an isomorphic layout effect before first paint (`src/components/layout/AppShell.tsx`). Server HTML and first client render now match, with no visible flash.

### 3.2 Mobile horizontal overflow (all pages at 360 px)
The TopBar's logo + four nav actions exceeded the viewport (measured 450 px scroll width).  
**Fix:** wrapping header, responsive wordmark/gaps, flexible nav (`src/components/layout/TopBar.tsx`). All five viewport widths now report `scrollWidth === viewportWidth`.

### 3.3 Playfield keyboard handler hijacked buttons
Pressing **Enter** on "Check Answer" also tapped a vertex (started an edge and immediately cleared the validation feedback). Arrow keys also hijacked `<select>` elements on the Lab.  
**Fix:** the global handler now ignores text inputs/selects, dialogs, and navigation keys on buttons/links; it still supports `Z` undo and `Escape` while a button is focused. Focus index is clamped after vertex deletion (`src/components/graph/Playfield.tsx`).

### 3.4 Numeric answers counted every keystroke as a move
Typing `12` added two moves and two history entries; clearing the field left the old answer in state, so "Check Answer" validated a stale value.  
**Fix:** all mechanics' `set-number` no longer increments moves; the play session replaces the current snapshot instead of appending one per keystroke; clearing dispatches `undefined` (`src/lib/mechanics/*`, `src/app/play/[levelId]/page.tsx`, `src/components/graph/Ledger.tsx`).

### 3.5 Vertex dragging was unusable
Every pointer-move pushed a history entry and incremented moves (dozens per drag), making par unreachable and Undo require dozens of presses.  
**Fix:** new `end-drag` action commits one move; drag updates replace the current snapshot; coordinates are clamped inside the board (`src/lib/mechanics/embed.ts`, `Playfield.tsx`, play page).

### 3.6 Playground edges displayed the wrong label
Every playground edge showed `0/<capacity>` ("empty pipe") instead of its weight.  
**Fix:** `0/N` is only rendered when a live flow value is supplied; otherwise weight/capacity is shown (`src/components/graph/EdgeCable.tsx`).

### 3.7 Edge-id collisions after deletion
`edges.length + 1` and `Date.now()` ids could collide after deleting an edge, breaking React keys and selection.  
**Fix:** deterministic `uniqueEdgeId()` used by build, select-count, and the playground (`src/lib/graph/basics.ts`).

### 3.8 Missing favicon and soft 404s
`/favicon.ico` produced a 404. Unknown `/play/*` and `/world/*` returned HTTP 200 with a not-found body.  
**Fix:** added `src/app/icon.svg`; added `generateStaticParams` + `dynamicParams = false` to route layouts. Unknown URLs now return **404** with a "Page not found" title.

### 3.9 Dialog accessibility
Dialogs had no focus trap, initial focus, focus restore, or scroll lock.  
**Fix:** `src/components/ui/Dialog.tsx` now labels the dialog, focuses the first control, traps Tab/Shift+Tab, restores the trigger on close, handles Escape, and locks background scroll.

### 3.10 Lab compare mode lost the start-vertex selector
While comparing algorithms, the Start/Source selector was replaced by the second-algorithm selector.  
**Fix:** both selectors are always rendered (`src/app/lab/page.tsx`).

---

## 4. Content and UX completion

### 4.1 Challenge briefings and hidden parameters
Many challenges changed the rule (path vs cycle, bridge vs articulation, independent set vs cover, target size, start/goal, palette limit) while showing the generic "same rule" text and the **main** hints. This made some challenges guesswork and some hints actively wrong.

- Added optional `mission`/`hints` to `LevelVariant` (`src/lib/levels/types.ts`).
- Added rule-specific briefings and hints for every affected challenge across red, orange, yellow, green, blue, purple, brown, pink, grey, white, and black.
- Challenge hints no longer fall back to main-level hints; if a challenge has no hints, the button is disabled and says "Hint (n/a)".
- Added `VariantNotes` (`src/components/graph/VariantNotes.tsx`) that surfaces validator-critical data:
  - **Partner graph** (red-5 isomorphism comparison) as a read-only SVG.
  - **Primal graph** (white-5 dual construction).
  - **Proposer/receiver preference lists** (purple-5 Gale–Shapley, including the changed challenge preferences).
  - **Certificate under test** (black-1 NP verification).
  - Route type, target type/size, colour limit, and open-vs-closed cycle rules.

### 4.2 Colour palettes matched validators
`pink-1` (3 colours), `pink-6` challenge (2), and `white-6` challenge (3) previously offered more swatches than the validator allowed. `paletteSize` now matches `maxColors`.

### 4.3 `blue-2` par made achievable
Each pipe increments by one per tap; the optimal flow needs 14 taps but par was 10, making 3 stars impossible. Par is now 14.

### 4.4 Connect tool restricted to levels that accept edits
Read-only counting levels (degree sum, faces, SCC, cycle/DAG, forbidden subdivision) no longer expose "Connect", which could change the drawing away from the fixed expected answer. Single-tool mechanics render a static mode label instead of a no-op button.

### 4.5 Misleading failure messages neutralised
Isomorphism, NP certificate, A*-vs-Dijkstra, and greedy-colouring failures no longer print the correct answer; they give guidance instead.

### 4.6 Small content corrections
- `black-4` now exposes the previously unreachable numeric fallback ("Minimum dominating set size").
- Hungarian matrix final stage renamed from "Independent Zero Assignment" to "Optimal Assignment" with an accurate description (only row/column reduction is shown).
- Dead `choiceAnswer === "impossible"` branches removed from three validators.

---

## 5. Validation integrity and algorithm robustness

### 5.1 Submitted graph trust boundary
`validateLevelAnswer` used `submission.graph` for every mechanic. A crafted/edited graph could change the expected answer of read-only levels (e.g. add an edge on `red-2` and submit the new degree sum; delete all vertices on `build-tree`; delete an original edge on the Chinese Postman level).  
**Fix:** only graph-editing kinds (`build-*`, `embed-planar`, and editable `select-components`) use the submitted graph; everything else uses the level variant's graph. `build-tree` additionally requires the original vertex set; `build-chinese-postman` requires every original edge to remain unchanged.

### 5.2 Validator holes closed
- Duplicate selected vertices no longer pad clique/independent-set/dominating-set/cover/cut sizes.
- Dijkstra traversal orders must contain every reachable vertex exactly once and start at the start vertex.
- Hall violator subsets must be duplicate-free.
- Flow values and capacities must be finite; source/sink must be distinct and present; edge endpoints must exist.
- Vertex/edge colourings reject `NaN`, `Infinity`, fractional, and negative values.
- Shortest-path selection must cost exactly the optimum (extra or malformed selections fail).
- Min-cut requires a directed, reachable, non-negative-capacity network and equality with max flow.
- Floyd–Warshall queries are bounds-checked; unreachable pairs fail cleanly.
- Topological orders reject ids that are not vertices.
- Prüfer answers require the graph to be a tree.
- Face counting rejects invalid (crossed) embeddings instead of accepting `-1`.
- Parallel-edge trails pick an unused arc instead of always the first.
- Non-bipartite expectations are verified against the actual graph.

### 5.3 Freeze / infinite-loop fixes
- `criticalPathDAG` no longer loops on empty or undirected graphs.
- `hungarianAssignment`/`hungarianWithTrace` fail closed on ragged/non-finite matrices instead of spinning.
- `aStar` fails closed on negative weights instead of looping on negative cycles.
- Dijkstra no longer mutates already-settled distances.
- `countEdgeCrossings` detects collinear overlaps and T-junctions, closing the "drag every vertex onto one line" planar bypass.
- Lab runners enforce `requiresDirected`/`requiresUndirected` (e.g. SCC on an undirected sample used to report a wrong component count) and verify that Hierholzer's chosen start covers every edge.
- Sorting/Prüfer tie-breaking uses a locale-independent comparator.

---

## 6. Security and performance

**Security**
- Added security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; disabled `X-Powered-By` (`next.config.ts`).
- Playground import caps: 80 vertices / 400 edges; duplicate and reserved prototype ids rejected; ids/labels length-limited; non-finite coordinates replaced with safe defaults; weights/capacities clamped; `directed` must be boolean.
- Progress import discards unknown level/world/discovery ids and invalid numeric fields; stars/hints/mistakes clamped.
- Manual add-vertex/add-edge limits in the playground.
- No secrets, credentials, analytics, or backend calls; all data stays in `localStorage`.

**Performance**
- Numeric typing and vertex dragging no longer create a state/history entry per keystroke/pixel.
- `exactChromaticNumber` is called once per colouring submission instead of twice.
- Static generation of all 66 level pages improves first-load routing.
- Locale-independent comparators keep algorithm output deterministic across environments.
- Exponential algorithms remain confined to small fixed level graphs; playground imports are capped.

---

## 7. Files

### Created
- `README.md`
- `.gitignore`
- `docs/chromatic-v2-completion-report.md`
- `tests/regressions.test.ts`
- `src/components/graph/VariantNotes.tsx`
- `src/app/icon.svg`
- `src/app/play/[levelId]/layout.tsx`
- `src/app/world/[id]/layout.tsx`
- `src/app/collection/layout.tsx`
- `src/app/lab/layout.tsx`
- `src/app/playground/layout.tsx`

### Modified
- App: `src/app/play/[levelId]/page.tsx`, `src/app/playground/page.tsx`, `src/app/lab/page.tsx`, `src/app/not-found.tsx`, `src/app/globals.css`, `next.config.ts`
- Components: `src/components/graph/{Playfield,Ledger,EdgeCable,ToolTray}.tsx`, `src/components/layout/{AppShell,TopBar}.tsx`, `src/components/ui/Dialog.tsx`
- Graph library: `src/lib/graph/{basics,traversal,directed,shortest-paths,matching,planarity,flow,coloring,trees}.ts`
- Domain: `src/lib/levels/{types,validators}.ts`, all 11 `src/lib/levels/worlds/*.ts`
- Mechanics: `src/lib/mechanics/{types,build,select-count,predict,compare,pick-edges,assign,traverse,embed}.ts`
- Progress/infra: `src/lib/progress/{store,schema}.ts`, `src/lib/lab/runners.ts`, `src/lib/playground/samples.ts`
- Tests/docs: `tests/progress.test.ts`, `docs/chromatic-product-roadmap.md`

### Removed
- No project source files were removed. A temporary `playwright-core` installed only for browser verification was uninstalled; it is not a project dependency.

---

## 8. Tests executed

`npm test` — **129 passed / 129**:

- `tests/graph.test.ts` — 7
- `tests/levels.test.ts` — 67 (all 66 levels + challenge reference solutions, invalid-submission rejection, discovery cards)
- `tests/regressions.test.ts` — 29 (**new**)
- `tests/progress.test.ts` — 4 (one new world-restoration test)
- `tests/palette.test.ts` — 12
- `tests/v1.1-features.test.ts` — 6
- `tests/v2-playground-lab-revision.test.ts` — 4

New regression coverage includes: hydration-safe store settings, edge-id collisions, numeric/drag move accounting, duplicate-selection and NaN-colour rejection, Dijkstra duplicate orders, Hall duplicates, flow finiteness, progress/import sanitisation, challenge briefings, palette limits, critical-path/A*/Hungarian hangs, collinear crossings, graph-trust boundary, spanning-tree collapse, postman edge deletion, collinear embeddings, foreign topological ids, lab direction guards, and reserved prototype ids.

The level audit also replayed every one of the 132 reference submissions through the corresponding mechanic's real `applyAction` sequence and re-validated the produced submission; all passed.

---

## 9. Browser verification

Performed against the production build (`npm run build && npm start`) in real Chrome via a temporary Playwright-core driver:

- All routes render with the intended titles; unknown level/world URLs return HTTP 404.
- `red-1` solved by clicking four edges → discovery card → challenge solved with five edges → "Level Complete" with **3 stars**.
- `localStorage` contained `completed: true`, `challengeCompleted: true`, `stars: 3`, one discovery.
- Reload preserved progress with **zero hydration errors**.
- No horizontal overflow at 360, 390, 768, 1024, or 1280 px.
- No console errors on real routes.
- Verified partner graph, preference lists, certificate panel, and the corrected playground edge labels render.

---

## 10. Remaining issues / external requirements

1. **`npm audit --omit=dev` reports 2 transitive `postcss` advisories inside Next.js 15.** The offered fix (`next@16`) is a breaking major upgrade. This app does not process untrusted CSS or source maps; upgrade intentionally when moving to Next 16.
2. **`next lint` is deprecated by Next.js 15** and will be removed in Next 16. The project remains on 15.5.x; migrate to the ESLint CLI when upgrading.
3. **No committed Playwright suite.** Browser verification was run for this audit with a temporary driver. Adding a maintained E2E suite would require committing a browser dependency and CI browser provisioning.
4. **No backend, authentication, or multi-device sync by design.** Progress is local to the browser profile and portable through JSON export/import.
5. **Exponential algorithms remain exact-only on small graphs.** This is intentional for the curriculum; playground imports are capped. If future levels exceed ~10 vertices for chromatic/TSP/dominating/Hall problems, those validators should move to bounded or approximate methods.

---

## 11. Exact commands to run

```bash
# from D:\chromatic
npm install

# development
npm run dev
# http://localhost:3000

# production
npm run build
npm run start
# http://localhost:3000

# quality gates
npm run typecheck
npm run lint
npm run check:slop
npm test
```

No environment variables, database, API keys, or external services are required.
