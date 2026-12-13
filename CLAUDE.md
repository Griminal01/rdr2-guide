# CLAUDE.md

Rules for anyone (human or agent) changing this repository. They are not
suggestions: most of them are enforced by tests in `src/test/policy.test.ts`,
`src/engine/firewall.test.ts` and `src/App.test.tsx`, and CI will not deploy a
build that breaks them.

The app is an offline-first, mobile-first walkthrough for Red Dead Redemption 2
that knows where the player is and shows only what they have reached.

## Commands

```sh
npm ci              # install exactly what the lockfile says (Node 22, see .nvmrc)
npm run dev         # local dev server
npm run typecheck   # app, tests and Vite config, all strict
npm run test        # Vitest, once
npm run build       # production build into dist/ with the service worker
npm run preview     # serve dist/ (at /rdr2-guide/, as on GitHub Pages)
npm run test:e2e    # Playwright at 412 × 915 with touch, against dist/ (build first)
```

Run `typecheck`, `test` and `build` before every commit, and `test:e2e` after
any change to layout, scrolling, sheets or backups. All four must pass; CI runs
them in that order and deploys only if every one is green.

## 1. British English throughout

- All copy, comments, identifiers we name, docs and commit messages use
  British spelling: colour, honour, behaviour, favourite, organise, realise,
  normalise, centre, travelling, licence (noun), grey, catalogue.
- The only exception is **official in-game names**, which keep Rockstar's
  spelling exactly as the game shows them. They live in `src/data/route.ts`,
  which the spelling check skips for that reason. Do not "correct" them.
- Third-party APIs keep their own spelling (`color` in CSS, `normalize()` on
  strings, `behavior` in `scrollIntoView`). Wrap, don't rename.
- Dates shown to the player are day-month-year (file names may use ISO
  `YYYY-MM-DD` so they sort).

## 2. Mobile viewport: 390–440 px

- Design for 390 px wide first; nothing may break between 390 and 440 px.
  Content is capped at `max-w-[440px]` and centred on wider screens.
- No horizontal scrolling, ever: `document.documentElement.scrollWidth` must
  equal `clientWidth` at 390 and 440. Long words wrap (`break-words`), tables
  become stacked rows.
- Respect the notch and home bar: use `env(safe-area-inset-*)` padding on
  anything pinned to an edge.
- Layout: a sticky, frosted header (title, search and backup buttons, the
  overall progress bar, and the pinned goals strip, shown only when something
  is pinned) and three bottom tabs (Guide, Checklists, Map) fixed to the
  bottom edge. No tab has a sub-nav. The Guide is one page per chapter: it
  opens on the chapter the player is in, and other chapters are a tap away
  under "Other chapters". Checklists opens on an index of three lists (100%
  checklists, Hunting and crafting, Challenges), each with a link back.
- `e2e/mobile.spec.ts` checks every screen at 412 × 915 (and 390 and 440) in
  a real browser: no sideways scroll, a touch swipe scrolls the page, sheets
  never trap it, and an old backup restores intact.
- Portrait only (the manifest says so). Don't build landscape-only UI.

## 3. Touch targets: minimum 44 × 44 px

- Every interactive element (`button`, `a`, `summary`, `input`, `select`,
  `textarea`, `label` for a control, anything with a click handler or
  `role="button"`) carries the `tap` utility (`min-height: 44px;
  min-width: 44px`, defined in `src/index.css`) or is visibly larger.
- The shared class strings in `src/components/ui.tsx` (`btn`, `btnPrimary`,
  `btnGhost`) already include `tap`. Use them rather than hand-rolling buttons.
- Small visuals are fine; small hit areas are not. Grow the hit area with
  padding, not with a bigger icon.
- Keep at least 8 px between adjacent targets.

## 4. Native document scrolling: never trap the body

- The page scrolls as one document. Never set `overflow: hidden`,
  `overflow: scroll` or `position: fixed` on `html` or `body`, and never
  toggle them from script (no scroll locks for sheets or menus).
- No full-height scroll containers: no `h-screen`, `h-dvh`, `h-svh`,
  `100vh` wrappers, and no `overflow-auto` / `overflow-y-scroll` regions that
  hold the main content. Nested scrolling breaks pull-to-refresh, the browser
  chrome collapse and "scroll to top" on iOS.
- Sticky (`sticky top-0`) is fine for the header; `fixed` is fine for the
  bottom tab bar and toasts (never for `html` or `body`). Expanding content
  uses `<details>` or in-flow sections, not modals.
- Sheets (search and filter, backup and restore) use `Sheet` from
  `src/components/Sheet.tsx`: they drop down in the document's flow under the
  header, the screen underneath is set aside with `hidden` (not unmounted),
  Escape closes them, and closing puts the scroll position and focus back.
  Don't build overlays or dialogs that need their own scrolling.
- `overflow-x: clip` on `body` is the one allowed overflow rule; it clips
  stray decoration without creating a scroll container.

## 5. Zero runtime external requests

- The installed app must work in aeroplane mode from first load onwards. It
  makes **no** network request to any host but its own origin.
- No CDNs, web fonts from Google, analytics, remote images, `fetch`,
  `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` in `src/`.
  Fonts come from `@fontsource/*` packages and are bundled.
- External URLs may appear only inside comments (for sources). Links shown to
  the player are plain text, never live `<a href="https://…">`.
- The service worker precaches the whole build (`vite.config.ts`). Don't add
  `runtimeCaching`; if something isn't in the precache, it shouldn't exist.
- New dependencies must be bundled at build time. Anything that phones home
  at runtime is rejected.

## 6. The Spoiler Firewall

The player must never see anything from a part of the story they have not
reached: not in the UI, not in search, not in recommendations, not in the DOM
(including attributes, `aria-*`, `title`, `id`, `data-*` and hidden elements).

How it works:

- `src/engine/graph.ts` builds the full route DAG and `createView()` turns
  it, plus the player's state, into a frozen `SpoilerSafeView`. The view
  contains only nodes that are done, available or missed in chapters the
  player has reached. Locked chapters appear only as a **count**; upcoming
  steps in the current chapter appear only as a **count**.
- **Only `src/state/useCompanion.ts` calls `createView()`.** Components,
  search (`src/engine/search.ts`) and the recommender
  (`src/engine/recommender.ts`) receive the view and nothing else.
- UI code must not import `GRAPH`, `buildGraph`, `evaluate`, `NodeDef` or
  `src/data/route.ts`. A policy test fails the build if it does.
- Never render node ids, decision ids or chapter ids into the DOM. React
  keys are fine (they never reach the DOM). If an element needs an `id` or
  `htmlFor`, generate it with `useId()`; never build one from engine ids.
- The next story mission's name, and anything the player has chosen to hide,
  is **not in the DOM at all** until they tap to show it: not as hidden text,
  not in an `aria-label`. Accessible names use the kind ("Story mission 7").
- Catching up (`catchUpTo` in `src/engine/state.ts`, offered as "Already
  playing?") is the one change that ticks steps outside the view, because the
  player has said where they are. Parts are offered as numbers ("Part 4"),
  never chapter titles, and the result is reported as a count, with an undo.
- Decisions appear only once the mission that makes them is done. Reminders
  appear only when their downstream step is in the view.
- Missable warnings say how many story missions remain, never the name of a
  mission the player cannot see yet.
- New data needs new firewall coverage: `firewall.test.ts` sweeps every point
  in the main story and checks the serialised view, search results and
  recommendations for every hidden title and id. If a visible string has to
  mention something hidden, add it to `SAFE_MENTIONS` with a reason, and get
  it reviewed.

Spoiler gates (the reference guides, a second, consent-based layer):

- Chapter guides live in `src/data/chapters/` (`ch2.ts` … `ep2.ts`), one file
  per part, each loaded with a dynamic `import()` by `loadGuide()` in
  `src/data/chapters/index.ts` and nowhere else. Chapter II is open by
  default; every later part opens only when the player confirms at its gate,
  strictly in order (one tap may open a reached chapter's gate together with
  the reached ones before it), and only the most recent can be locked again.
- `loadGuide()` refuses a closed gate, so a gated guide's text is never even
  parsed before the player opens it. The memorial sites list
  (`src/data/memorials.ts`) loads the same way, behind the epilogue gate.
  Never import these files statically: a policy test fails, and the build
  itself fails (`gatedChunks` in `vite.config.ts`) if any of them lands in a
  chunk loaded at start-up.
- A gate the player has neither opened nor reached is called "Next part",
  never by its chapter title.
- Opening a gate is not reaching the chapter. Inside an open guide, a step
  that is not in the spoiler-safe view shows only its kind and number until
  the player taps to show it; the next story mission and graves follow the
  usual reveal rules. Details, choices and advice render only when expanded
  (use `Disclosure` from `ui.tsx`, which keeps closed content out of the DOM).
- Logging a guide choice needs the step to be done (`recordGuideChoice`).
- Reference items (checklists, hunting, map pins) carry an `unlock` chapter
  and are not rendered, only counted, until that chapter's gate is open.
  `visiblePins` in `src/data/mapPins.ts` is the map's filter: open chapters,
  switched-on layers, unfinished items, and route steps only while they are
  available in the view. Map labels skip the camps of chapters still gated.
- `src/data/chapters/index.ts` and `src/data/mapPins.ts` read the route to
  name steps; they are the only bridges, and they hand components resolved
  guides and filtered pins, never the graph.
- "How to do it" on the Guide's handbill and step rows (`GuideSteps.tsx`,
  `Handbill.tsx`; where the step starts comes first, shown open on the
  handbill) reads only open guides, and only for a step whose title is
  showing: one in the view whose name is not sealed, or, inside an open guide,
  a step ahead that the player has tapped to show (the gate rule above). A
  step whose title is hidden gets nothing, not even an empty fold.
  "Nearby, for 100%" on the handbill (`Nearby.tsx`, `src/data/nearby.ts`)
  follows the same rule, and lists only entries whose list and chapter are
  open (`isChapterOpen`).

Writing data (`src/data/annotations.ts`):

- Notes, reminders and audit notes must be readable by someone who has *just*
  reached the step they're attached to. Say what to do, not what happens.
- `collection` marks a step that only starts a long collection. It needs a
  "(finish)" step later in the same chain, and its note starts "Tick it once
  you’ve met him/her" (`collections.test.ts`). If a checklist lists the
  sites, set that section's `startedBy` to the step.
- Route order inside a stretch of free time is for riding, not for the
  community guide's order: keep linked stops together and never move a stop
  that appears a day or two after an earlier part any earlier (see the header
  of `src/data/route.ts`).
- Every claim cites a source in the file header. Mark anything only one
  source supports as medium confidence in a comment.
- Don't put spoilers in commit messages, PR titles or this file either.

Writing guides and reference data (`src/data/chapters/`, `hunting.ts`,
`completion.ts`, `collectibles.ts`, `memorials.ts`):

- A guide never repeats titles: steps point at route node ids and take their
  names from the route. Every node of the chapter appears exactly once, in
  route order (`guides.test.ts`).
- Text attached to a step must make sense to someone who has just reached it.
  Text anywhere in a guide may name things from its own chapter and earlier,
  but never later missions, characters' fates or later camps:
  `spoilersIn()` in `src/test/spoilerText.ts` checks every string against
  later titles, ids and camps.
- Positions come from the gazetteer (`src/data/places.ts`): data refers to a
  place id plus an optional nudge, never raw coordinates. Positions are
  approximate and hand-placed; nothing is traced from map artwork.
- The map's outlines (`src/data/mapGeometry.ts`) are generated from the
  game's own zone and track data by `scripts/build-map-geometry.py`. Never
  edit that file by hand; re-run the script. Every place must lie on the land
  and inside its own state by those borders (`places.geometry.test.ts`).
- Ids of checklist entries, satchels, trinkets and guide extras are saved in
  the player's ticks, so they are permanent, like node ids.
- Each data file cites its sources in its header; single-source claims are
  marked medium confidence in a comment.

## Engine rules

- `src/engine/` is pure TypeScript: no DOM, no React, no `localStorage`, no
  `Date.now()`. Time comes in as a `now` argument. That keeps it testable.
- The route is a DAG. `buildGraph` rejects cycles, unknown or forward
  dependencies, missable deadlines that are not later story missions, and
  reminders that are not downstream of their decision. Fix the data, don't
  loosen the check.
- Node ids (`c2.some-mission`) and `v1` aliases in `src/data/route.ts` are
  **permanent**: saved progress points at them. Add new ids; never rename or
  reuse one. If a step must go, keep its id and alias mapping.
- Recommendation order is fixed: missable deadlines > unlocked high-value
  interludes > decision reminders > next story mission > free time. Tiers are
  bands (`TIER_BASE`, `TIER_SPAN`) so urgency within a tier can't jump a tier.
  Changing the order needs a test that says why.

## State and migrations

- Progress lives under `localStorage['rdr2_companion_state']` (schema 5).
  Older shapes (v1, v2, v3, v4) are documented in `docs/legacy-state.md`.
- Pinned goals (at most three) live under `rdr2_companion_ui`
  (`src/state/uiPrefs.ts`): device-only interface state, not progress, so not
  in backups. Pin keys are `node:<id>` or `check:<id>`; they stay in memory and
  storage, never in the DOM. A pin outside the view is counted, never named.
- Restoring a backup is two taps: `previewImport` (in `storage.ts`) works out
  the merge without writing anything, the player sees the difference as counts
  only, then confirms.
- Migration is **non-destructive**: the input is never mutated, a verbatim
  copy of any legacy payload is archived (in the state and under
  `rdr2_companion_state.legacy-vN`), unreadable data is archived before
  starting fresh, and every import snapshots the current state so it can be
  undone. Nothing is silently dropped: unmapped entries are reported.
- A schema change means a new `migrateVnToVn+1` step, a fixture of the old
  shape in `src/engine/__fixtures__/`, and a fidelity test. Never edit a
  released step's behaviour.
- Imports merge, they don't replace: completions, ticks and opened gates are
  unioned, the newer decision wins and conflicts are reported, counters take
  the maximum.

## Code style

- TypeScript strict, `noUncheckedIndexedAccess`. No `any`; use `unknown` and
  narrow.
- Tailwind v4 utilities and the theme tokens in `src/index.css` (`bg-card`,
  `text-mute`, `border-line`, …). Use a token where one fits; no `style=`
  colours.
- Semantic HTML first (`button`, `details`, `fieldset`, `nav`), visible focus
  rings, `prefers-reduced-motion` respected. Text contrast at least 4.5 : 1
  against its background (`blood` is for fills and borders, not small text).
- Tests sit next to the code (`*.test.ts`). UI tests use Testing Library
  queries by role and name.

## Look and feel

A ledger read by lamplight: dark baize green, cream ink, brass.

- Two typefaces, both bundled. Ultra (`font-display`) is the wood-type face,
  kept for the wordmark, chapter titles and the headline on the Guide's
  handbill. Newsreader (`font-sans`) sets everything else, section
  titles included.
- Colour carries meaning, so don't spend it on decoration: brass is what to
  act on next, crimson is what will be lost, sky is the player's own choice,
  sage is cleared. Text uses the `-ink` shades (`crimson-ink`,
  `emerald-ink`); `crimson`, `emerald` and `blood` are for borders and fills.
- Sections are ruled off (`Card`), not boxed. Only warnings, the all-clear
  and the handbill get a frame.
- Labels are sentence case, often italic: no all-caps eyebrows, and no meta
  joined with middle dots (use commas). Status marks are `Chip` stamps.
- Ticks are hand-drawn brass marks (`TickMark`); finished steps are struck
  through (`struck`). Hidden names sit behind a sealed slip (`slip`, `Seal`).
- One moment of motion: the handbill settles in (`bill-in`). Nothing else
  animates on its own.
- The map is a survey chart under the same lamp: terrain is told apart by
  tone and a faint texture (the `sea`, `land`, `plains`, `forest`,
  `mountains`, `swamp`, `desert` and `water` tokens), so the pins keep the
  colour. Every pin layer has its own symbol as well as its colour, and names
  on the map never sit on a pin or a control.
- A label that follows a chapter title must not begin with I or V: the DOM
  sweep reads the text run together, and "Chapter II" + "In…" spells a later
  chapter. So a chapter's stamp reads "Under way", never "In progress".

## Deployment

`.github/workflows/deploy.yml` runs `npm run typecheck`, `npm run test`,
`npm run build` and `npm run test:e2e` on pull requests and on pushes to
`main`, and deploys `dist/` to GitHub Pages only from `main`. The site is
served from `/rdr2-guide/`; set `BASE_PATH` to build for another path.
