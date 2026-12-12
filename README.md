# RDR2 State-Aware Walkthrough

An offline-first, mobile-first walkthrough for Red Dead Redemption 2 that knows
where you are in the story and shows only what you have reached.

<img src="docs/screenshot-next.png" alt="The Next tab at 390 px: a recommended next step with the mission name hidden until tapped, and a card describing the current chapter." width="320">

- **Recommended next.** A ranked list of what to do now: anything you are
  about to miss first, then worthwhile side content that has just opened up,
  then reminders about choices you made, then the next story mission.
- **Spoiler Firewall.** Later chapters are never searched, recommended or
  rendered; they don't exist in the page until you reach them. Even the next
  story mission's name stays hidden until you tap to show it.
- **Decision memory.** Record the choices you make; steps further on remind
  you what you chose when it matters.
- **Pre-finale missables audit.** When the next story mission is a point of no
  return, the app shows what you will lose if you carry on.
- **Works offline.** Installable PWA, everything precached, no requests to any
  other site. Progress stays on your device unless you export it.
- **Keeps old saves.** Backups from earlier versions (v1, v2, v3) import
  without losing anything. See [docs/legacy-state.md](docs/legacy-state.md).

## Getting started

Needs Node 22 (`.nvmrc`).

```sh
npm ci
npm run dev         # http://localhost:5173/rdr2-guide/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload (no service worker) |
| `npm run typecheck` | Strict type-check of the app, the tests and the Vite config |
| `npm run test` | Vitest, once (`npm run test:watch` to keep it running) |
| `npm run build` | Production build into `dist/`, with the service worker and manifest |
| `npm run preview` | Serve `dist/` locally, the way GitHub Pages will |

## How it fits together

```
src/
  data/        the route (permanent ids), annotations with sources, compiler
  engine/      pure TypeScript, no DOM or storage
    graph.ts        builds and validates the DAG; createView() = the firewall
    recommender.ts  "Recommended next" scoring and the missables audit
    migrations.ts   v1 → v2 → v3 → v4 import, non-destructive
    storage.ts      load, save, archive, import, undo, export
    search.ts       searches the spoiler-safe view only
  state/       useCompanion: the one place the view is created
  components/  React UI (Next, Route, Audit, More)
  pwa/         update prompt
```

The engine takes the full route and your progress and produces a frozen,
spoiler-safe view. Everything the UI shows, searches or recommends comes from
that view. Tests sweep every point in the main story to prove nothing from
ahead of you leaks into the view, search results, recommendations or DOM.

Rules for contributors, including British English, 44 × 44 px touch targets
and native scrolling, are in [CLAUDE.md](CLAUDE.md).

## Deployment

`.github/workflows/deploy.yml` type-checks, tests and builds every pull request
and every push to `main`, and deploys `dist/` to GitHub Pages from `main`.

One-off setup in the repository: **Settings → Pages → Build and deployment →
Source: GitHub Actions**.

The build assumes it is served from `/rdr2-guide/`. To serve it from elsewhere,
set `BASE_PATH`, for example `BASE_PATH=/ npm run build`.

## Credits

The route order is adapted from the community guide "Best in the West 100%,
Logical, and Chronological Order". Missable and point-of-no-return notes cite
their sources in `src/data/annotations.ts`. Red Dead Redemption 2 is a
trademark of Take-Two Interactive; this is an unofficial fan project.
