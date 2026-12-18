# RDR2 State-Aware Walkthrough

An offline-first, mobile-first walkthrough for Red Dead Redemption 2 that knows
where you are in the story and shows only what you have reached.

<img src="docs/screenshot-guide.png" alt="The Guide at 390 px on its dark green ledger, partway through Chapter II: the wood-type title, search and backup buttons and the overall progress bar in the header; the chapter's title in wood type with You are here, camped at Horseshoe Overlook, and its counts of steps done and extras ticked; a closed About this chapter fold; a framed handbill for story mission 15 headed Next in the story, with the mission name hidden behind a sealed slip until tapped, a pin button and a Mark done button; below it Then, with the chapter's finished steps folded away and a Stop and do this errand to buy the Varmint Rifle in Valentine; and the Guide, Checklists and Map tabs along the bottom." width="320">

- **Built for one hand.** A sticky, frosted header with a live overall
  progress bar and, once you pin something, up to three pinned goals (tap one
  to jump to it). Three tabs along the bottom: Guide, Checklists and Map.
  Search, filters and backups drop down from the header without ever locking
  the page.
- **One page per chapter.** The Guide opens on the chapter you are in: what
  to do now and how, then the rest of the chapter in order, with the steps
  you have finished folded away. Other chapters, Chapter I included, are a
  tap away. Checklists opens on an index of the 100% lists, Hunting and
  crafting, and Challenges.
- **Already playing?** Pick the part of the story you are in and every story
  mission before it is ticked for you (side steps too, if you like), with an
  undo. Later parts are offered as numbers only.
- **Do this now.** The top of the Guide holds the one step to do next, ranked
  the same way every time: anything you are about to miss first, then
  worthwhile side content that has just opened up, then reminders about
  choices you made, then the next story mission. Tick it and the next one
  takes its place.
- **How to do it.** Every step in an open guide unfolds to say where it
  starts, with a jump to its pin on the map, then how to play it. Collections
  that run all game (cigarette cards, dinosaur bones, rock carvings,
  legendary fish, the greenhouse orders) are marked "Start now, finish
  later", and those with a checklist link straight to it.
- **Nearby, for 100%.** The step in hand lists the unfinished checklist
  entries close to where it starts, marked optional, so pickups for 100% fit
  into the ride you are already on.
- **Less riding.** Within each stretch of free time the stops are ordered as
  a short loop instead of zig-zagging across the map.
- **Spoiler Firewall.** Later chapters are never searched, recommended or
  rendered; they don't exist in the page until you reach them. Even the next
  story mission's name stays hidden until you tap to show it.
- **Decision memory.** Record the choices you make; steps further on remind
  you what you chose when it matters.
- **Pre-finale missables audit.** When the next story mission is a point of no
  return, the Guide shows what you will lose if you carry on, and every
  chapter's page ends with what can still be lost in it.
- **Chapter guides behind spoiler gates.** A guide per part of the story,
  read in the Guide itself: recommended order with start points, tactics, the
  best choices (logged so later steps can remind you), missables and loot,
  "while you're near" notes, "stop and do this" detours, companion activities
  and camp requests. Chapter II is open; each later part opens only when you
  confirm, in order (one tap opens every part you have already reached), and
  its file is not even loaded until then.
- **Offline map.** A survey chart drawn from the game's own zone and track
  data: the real coastline, state borders, districts shaded by terrain
  (snowy Grizzlies, forest, plains, swamp, desert), lakes and rivers, and the
  railways. It opens on your camp and this stretch's ride, with a pin for
  everything still to do in the parts you have opened, each with its own
  symbol. Pinch, drag, double-tap or use the buttons and keys; tap a pin for a
  drawer that jumps straight to the entry.
- **Your ride.** The stops in this stretch of free time drawn as a numbered
  route from camp to the next story mission, with the distance of each leg.
- **Route bundler.** Every unfinished task grouped by region and place,
  busiest first, so one ride can clear a cluster.
- **Hunting.** Pearson's seven satchels with a combined "pelts still needed"
  tracker, every Fence talisman and trinket with "do not sell" alerts for the
  jewellery they need, and a clean-kill weapon matrix.
- **100%.** The official completion breakdown and its checklists: legendary
  animals and fish, gang hideouts, collectibles and post-story memorial sites
  (behind the epilogue gate).
- **Challenges.** All 90 ranks in nine categories, each leading with the rank
  that is active now (only that one counts), with overlap hints.
- **Works offline.** Installable PWA, everything precached, no requests to any
  other site. Progress stays on your device unless you export it.
- **Keeps old saves.** Backups from earlier versions (v1 to v4) import
  without losing anything, and you see what a backup would change before it
  is merged. See [docs/legacy-state.md](docs/legacy-state.md).

## First session

Start on **Guide** and mark only missions you have completed. Pin a goal to return to it quickly. Open **Checklists** for optional progress or **Map** for locations. Use the header backup controls before changing browsers or clearing storage.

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
| `npm run test:e2e` | Playwright at 412 × 915 with touch, against `dist/` (run `build` first) |

## How it fits together

```
src/
  data/        the route (permanent ids), annotations with sources, compiler
    chapters/       one lazily loaded guide per part, behind spoiler gates
    hunting.ts      satchels, talismans and trinkets, clean-kill matrix
    completion.ts   official 100% breakdown and checklists (+ collectibles.ts)
    memorials.ts    post-story memorial sites, loaded behind the epilogue gate
    places.ts       gazetteer and outline geometry for the map
    mapPins.ts      pins built from the data, and the map's filter
  engine/      pure TypeScript, no DOM or storage
    graph.ts        builds and validates the DAG; createView() = the firewall
    recommender.ts  "Do this now" scoring and the missables audit
    migrations.ts   v1 → v2 → v3 → v4 → v5 import, non-destructive
    storage.ts      load, save, archive, import, undo, export
    search.ts       searches the spoiler-safe view only
  state/       useCompanion (the one place the view is created), lazy loaders,
               pinned goals, filters, and what one chapter's page holds
  components/  React UI: header, bottom tabs, sheets, and the screens (the
               Guide, the Checklists index, 100%, Hunting, Challenges, Map)
  pwa/         service worker registration (updates itself)
e2e/           Playwright checks in a phone-sized browser
```

The engine takes the full route and your progress and produces a frozen,
spoiler-safe view. Everything the UI shows, searches or recommends comes from
that view. Tests sweep every point in the main story to prove nothing from
ahead of you leaks into the view, search results, recommendations or DOM.

The guides, map, hunting and 100% screens add a second layer: gates you open
yourself. Nothing from a gated part is rendered or even loaded before you open
it, and the build fails if a gated file could reach the start-up bundle.

Rules for contributors, including British English, 44 × 44 px touch targets
and native scrolling, are in [CLAUDE.md](CLAUDE.md).

## Deployment

`.github/workflows/deploy.yml` type-checks, tests and builds every pull request
and every push to `main`, then runs the Playwright mobile check against the
build, and deploys `dist/` to GitHub Pages from `main` only if all of that
passed. The service worker updates itself (`registerType: 'autoUpdate'`):
progress is saved on every change, so the reload never loses anything.

One-off setup in the repository: **Settings → Pages → Build and deployment →
Source: GitHub Actions**.

The build assumes it is served from `/rdr2-guide/`. To serve it from elsewhere,
set `BASE_PATH`, for example `BASE_PATH=/ npm run build`.

## Credits

The route order is adapted from the community guide "Best in the West 100%,
Logical, and Chronological Order", with the stops in each stretch of free time
reordered to cut down on riding (see the header of `src/data/route.ts`). Missable and point-of-no-return notes cite
their sources in `src/data/annotations.ts`. Red Dead Redemption 2 is a
trademark of Take-Two Interactive; this is an unofficial fan project.
