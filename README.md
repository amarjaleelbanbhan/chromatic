# Chromatic — Graph Theory Puzzle Game

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Famarjaleelbanbhan%2Fchromatic)

Chromatic is a local-first, single-player graph theory learning game built with Next.js 15, React 19, TypeScript, Tailwind CSS, Zustand, and Motion. It contains 66 hand-authored levels across 11 color worlds, a discovery-card reference library, a graph playground, and a step-by-step algorithm laboratory.

The app has no backend and no account system. Progress lives in `localStorage` on the current device and can be exported/imported as JSON from Settings.

## Requirements

- Node.js 20 or newer (verified on Node 26.12.1)
- npm

## Quick start

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

There are no environment variables or external services required.

## One-click deploy

Use the **Deploy with Vercel** button at the top of this README. Vercel auto-detects Next.js, runs `npm install` and `npm run build`, and needs no environment variables.

To deploy from the CLI instead:

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run Next.js/ESLint rules |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run the Vitest suite (129 tests) |
| `npm run check:slop` | Run the repository's dead-code/placeholder scanner |

## Features

- **66 levels / 11 worlds** — foundations, traversal, trees, shortest paths, flow, matching, coloring, circuits, directed graphs, planarity, and NP-hard problems.
- **10 mechanics** — build, select/count, traverse, pick edges, assign colors/flows, trace, embed, order, predict, and compare.
- **Discovery cards** — 66 theorem/definition/algorithm cards with formal statements, applications, misconceptions, and related concepts.
- **Graph Playground** — build directed/weighted graphs, inspect properties live, apply layouts, undo/redo, and export/import strict JSON.
- **Algorithm Laboratory** — 15 algorithms with step playback, complexity metadata, and side-by-side comparison.
- **Progress** — stars, challenge completion, world restoration, spaced revision hints, and JSON export/import.
- **Accessibility** — keyboard-navigable graph tokens, focus-trapped dialogs, reduced-motion mode, color-blind glyphs, and responsive layout down to 360 px.

## Project structure

```
src/
  app/                 Next.js App Router routes (home, world, play, collection, lab, playground)
  components/
    graph/             Playfield, edges, vertices, Ledger, playback/matrix, variant briefings
    layout/            AppShell, TopBar, ControlTutorial
    ui/                Button, Panel, Dialog, Meter, StarRow
    icons/             Custom SVG icon set
  content/             Worlds and discovery-card content
  lib/
    graph/             Pure TypeScript graph algorithms (no React/DOM)
    levels/            66 level definitions and validators
    mechanics/         Interactive state machines for each puzzle mechanic
    progress/          Zustand store, schema, migrations, revision queue
    playground/        Sample graphs, layouts, strict JSON import/export
    lab/               Algorithm runner metadata
    design/            Design tokens, palette, contrast utilities
tests/                 Vitest unit/integration tests
docs/                  Roadmap, audits, and completion report
```

## Data and privacy

- No analytics, cookies, telemetry, or network requests after the initial page load (fonts are self-hosted by Next.js).
- Progress is stored under the `chromatic-progress-v1` localStorage key.
- Imports are validated and size-limited; unknown level/world/discovery ids are discarded.

## Testing and verification

```bash
npm run typecheck
npm run lint
npm run check:slop
npm test
npm run build
```

The final audit also exercised every route in a real Chrome session, solved `red-1` plus its challenge end-to-end, verified progress persistence across reloads, checked 360 px mobile layouts, and confirmed 404 responses for unknown level/world URLs. See `docs/chromatic-v2-completion-report.md`.

## In development

`src/content/quest/` and `src/lib/quest/` contain an early, unwired build of a
second game mode — a four-chapter university graph-theory exam-prep campaign
("Graph Theory: The Final Quest") with its own engine, grading, and
`localStorage` progress store. It is not linked from any route yet and is
intentionally excluded from `tsc`/`npm run build` via `tsconfig.json` until
its content (chapters, bosses, final exam) is complete. See
`docs/content-authoring.md` for the content contract.

## Known limitations

- The only `npm audit` production findings are transitive `postcss` advisories inside Next.js 15; the offered fix is a breaking upgrade to Next.js 16. The app does not process untrusted CSS, so this is documented rather than force-upgraded.
- `next lint` is deprecated by Next.js 15 and will be removed in Next.js 16; the project remains on Next 15.5.
- `localStorage` is device-local by design. Use Settings → Export/Import to move progress.
- Exact exponential algorithms (chromatic number, dominating set, TSP, etc.) are used only on the small, fixed level graphs; playground imports are capped at 80 vertices / 400 edges.
