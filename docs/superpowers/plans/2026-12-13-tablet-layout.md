# Tablet Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the site work well on a Samsung Galaxy Tab S7 lying flat in landscape (tab rail, two panes, "Do this now" kept in view), and upright (one wider column), with phones unchanged.

**Architecture:** One DOM, arranged by CSS at two new breakpoints (`medium` from 600 px wide, `wide` from 1,000 × 600). Where CSS cannot decide, a `useWide()` media-query hook chooses what renders (never a second copy). Sticky panes get their `top` from a small measuring hook so a pane taller than the screen sticks by its bottom edge. No engine, data or saved-state change.

**Tech Stack:** React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind v4 (`@custom-variant`), Vitest + Testing Library (jsdom), Playwright (projects per screen size).

**Spec:** `docs/superpowers/specs/2026-12-13-tablet-layout-design.md`. Read it first; its "How it gets checked" section is the acceptance list.

## Global Constraints

- Everything in `CLAUDE.md`, except the two rules this work rewrites on purpose (Task 6 rewrites them): the 390–440 px cap and "Portrait only". Run `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` before every commit; all four pass.
- Phones narrower than 600 px look exactly as they do now. Every new class is behind `medium:` or `wide:`; no unprefixed class changes on an element phones show.
- One DOM: nothing rendered twice for different sizes. `useWide()` may change only what renders where CSS cannot (which folds start open, what `#lists` shows beside the index, whether the back link renders).
- No scroll containers: no `overflow-auto`/`overflow-y-*`, no `h-screen`/`h-dvh`/`h-svh` wrappers holding content. A pane sized `calc(100dvh - var(--header-h) - …)` (the map frame) is allowed; it holds no scrolling content.
- Sticky panes use `position: sticky` and a measured `top`; nothing sticky may hide any part of itself out of reach.
- Touch targets 44 × 44 px, 8 px apart, at every size. No sideways scroll at 390, 440, 600, 800, 915 × 412, 1,024 and 1,280.
- Spoiler Firewall unchanged: nothing hidden reaches the DOM at any size.
- British English in copy, comments, identifiers and commit messages; no mission names or story events in commits, docs or CLAUDE.md.
- Breakpoints, exactly: `medium` = `(min-width: 600px)`; `wide` = `(min-width: 1000px) and (min-height: 600px)`.
- Test sizes, exactly: phone `412 × 915` (existing), tablet lying flat `1280 × 720`, tablet upright `800 × 1232`, phone on its side `915 × 412`.

## Review Focus

1. **Turning the tablet mid-use** (wide ↔ medium): the chosen chapter, open folds and ticks survive, and nothing appears twice. Task 3.
2. **Revealing the next mission's name at wide** makes "Do this now" grow (how-to opens): the card must not jump out of view, and "Mark done" stays reachable. Task 3.
3. **A sheet opened at wide** (search or backup): it drops down beside the rail, the panes are set aside, closing puts scroll and focus back. Task 2.
4. **A jump at wide** (search result, pinned goal, map "Open in the guide") to a row low in the right pane: the row scrolls into view under the header and glows; the left pane stays put. Task 3.
5. **A phone turned sideways (915 × 412)**: header and bottom bar leave room to read; nothing is sticky; the map is not taller than the screen. Tasks 2 and 5.

## File Structure

| File | Responsibility | Task |
|---|---|---|
| `src/index.css` | `medium` and `wide` custom variants; bar-or-rail scroll padding | 1, 2 |
| `src/state/useLayout.ts` (new) | `WIDE_QUERY`, `useWide()` | 1 |
| `src/components/useStickyPane.ts` (new) | measured `top` for a sticky pane | 3 |
| `src/test/setup.ts`, `src/test/layout.ts` (new) | `matchMedia` stub, `setWide()` | 1 |
| `vite.config.ts`, `src/test/policy.test.ts` | manifest `orientation: 'any'` and its check | 1 |
| `src/App.tsx`, `src/components/Header.tsx`, `Sheet.tsx`, `src/pwa/OfflineReady.tsx` | shell at medium and wide (caps, rail, offsets) | 2 |
| `playwright.config.ts`, `e2e/mobile.spec.ts`, `e2e/tablet.spec.ts` (new) | size projects; size-aware helpers; wide-only checks | 2–5 |
| `src/components/GuideView.tsx`, `ChapterPage.tsx`, `Handbill.tsx` | Guide in two panes | 3 |
| `src/components/ChecklistsIndex.tsx`, `src/App.tsx` | Checklists side by side | 4 |
| `src/components/MapView.tsx` | Map side by side; medium height cap | 5 |
| `CLAUDE.md`, `README.md`, `docs/screenshot-tablet.png` (new) | rules and docs | 6 |

---

### Task 1: Breakpoints, the `useWide` hook and an unlocked orientation

**Files:**
- Create: `src/state/useLayout.ts`, `src/state/useLayout.test.ts`, `src/test/layout.ts`
- Modify: `src/index.css`, `src/test/setup.ts`, `vite.config.ts`, `src/test/policy.test.ts`

**Interfaces:**
- Produces:

```ts
// src/state/useLayout.ts
export const WIDE_QUERY = '(min-width: 1000px) and (min-height: 600px)';
/** True at the wide layout. False where matchMedia is missing (jsdom), so tests default to the phone layout. Re-renders when the answer changes (rotation). */
export function useWide(): boolean;
// src/test/layout.ts
/** Installs a matchMedia stub answering WIDE_QUERY with `wide` (and false for anything else), and notifies listeners. Call inside act(). */
export function setWide(wide: boolean): void;
/** Removes the stub (back to no matchMedia). */
export function resetLayout(): void;
```
- CSS variants (Tailwind v4, in `src/index.css`): `@custom-variant medium (@media (min-width: 600px));` and `@custom-variant wide (@media (min-width: 1000px) and (min-height: 600px));`. Check the `@custom-variant` syntax against the installed Tailwind version's docs before relying on it.

- [ ] **Step 1: Write failing tests**
  - `src/state/useLayout.test.ts`: `useWide()` is `false` with no `matchMedia`; `true` after `setWide(true)`; flips back to `false` after `setWide(false)` and the component re-rendered; `resetLayout()` in `afterEach`.
  - `src/test/policy.test.ts`, new test "lets the installed app turn with the device": `vite.config.ts` contains `orientation: 'any'` and not `orientation: 'portrait'`.
- [ ] **Step 2: Run** `npx vitest run src/state/useLayout.test.ts src/test/policy.test.ts`. Expected: FAIL (module missing; orientation still portrait).
- [ ] **Step 3: Implement** `useLayout.ts` with `useSyncExternalStore` over `window.matchMedia(WIDE_QUERY)`; `layout.ts`; the two variants in `index.css`; `orientation: 'any'` in `vite.config.ts`. `setup.ts` imports nothing new (tests opt in with `setWide`).
- [ ] **Step 4: Run** the same tests: PASS. Then all four commands.
- [ ] **Step 5: Commit** "Add the medium and wide breakpoints, and let the installed app turn"

---

### Task 2: The shell at medium and wide, and e2e at every size

**Files:**
- Modify: `src/App.tsx`, `src/components/Header.tsx`, `src/components/Sheet.tsx`, `src/pwa/OfflineReady.tsx`, `src/index.css`, `playwright.config.ts`, `e2e/mobile.spec.ts`
- Create: `e2e/tablet.spec.ts`

**Interfaces:**
- Consumes: the `medium:` and `wide:` variants (Task 1).
- Produces: a page column whose cap is 440 px (phone), 720 px (`medium:`), and at `wide:` the full width right of the rail. The rail is `nav[aria-label="Sections"]`, the same element as the bottom bar. The rail's width lives in one place: `--rail-w: 5.5rem` on `:root` inside the wide media query in `src/index.css`; header, main, footer, sheets and toast offset by it.

Decisions:
- **Caps:** `App.tsx` `main` and `footer`, `Header.tsx` inner row and tab list, and `Sheet.tsx` gain `medium:max-w-[720px]`. At `wide:`, `main` and `footer` lose the cap (`wide:max-w-none`) and get `wide:pl-[calc(var(--rail-w)+1.5rem)] wide:pr-6`; the header's inner row likewise; sheets stay capped at 720 and centre in the space right of the rail.
- **Rail:** `BottomTabs` at `wide:` is `wide:inset-y-0 wide:left-0 wide:right-auto wide:w-[var(--rail-w)] wide:border-t-0 wide:border-r wide:pt-[var(--header-h)] wide:pl-[env(safe-area-inset-left)] wide:pb-[env(safe-area-inset-bottom)]`, its list one column with 8 px gaps; the active marker moves from the top edge to the left edge. Same element, same links.
- **Bottom offsets at wide:** footer and the open-sheet spacer bottom padding drop to `wide:pb-8`; `html`'s `scroll-padding-bottom` is `12px` at wide (in `index.css`, inside the wide media query); the toast is `wide:left-[calc(var(--rail-w)+1rem)] wide:right-auto wide:bottom-[calc(1rem+env(safe-area-inset-bottom))]`, and `medium:max-w-[688px]`.
- **e2e projects** in `playwright.config.ts`: keep `mobile-412x915`; add `tablet-flat-1280x720`, `tablet-upright-800x1232`, `phone-side-915x412` (each `isMobile: true`, `hasTouch: true`, `deviceScaleFactor: 1`, its viewport). Every spec runs in every project.
- **Helpers in `e2e/mobile.spec.ts`** read the size from `page.viewportSize()`:
  - `swipeUp` starts at the horizontal centre of `main` (`main`'s bounding box) and vertically at 80% of the viewport height, moving up by `min(500, 50% of height)`;
  - the tab check asserts the bar's bottom equals the viewport height when not wide, and when wide asserts the rail's left is 0 and its height equals the viewport height;
  - every "page is taller than the screen" check is skipped, per view, only when that view's page is not taller than the screen at that size (measure, don't hard-code `lists`);
  - the sheets' swipe distance and `scrollY` threshold are relative to the viewport height;
  - the 390 and 440 px loop stays, and adds 600, 800 and 1,024 (at height 900).

- [ ] **Step 1: Write the failing e2e checks** in `e2e/tablet.spec.ts` (run only where `isWide`, i.e. the 1280 × 720 project; `test.skip` elsewhere):

```ts
test('the tabs are a rail on the left and there is no bottom bar', async ({ page }) => {
  await seed(page, midChapterTwo()); await open(page, 'guide');
  const rail = await page.getByRole('navigation', { name: 'Sections', exact: true }).boundingBox();
  expect(rail?.x).toBe(0);
  expect(Math.round(rail?.height ?? 0)).toBe(720);
  expect(rail?.width ?? 0).toBeLessThan(120);
});
test('the page uses the width beside the rail', async ({ page }) => {
  await seed(page, midChapterTwo()); await open(page, 'guide');
  const main = await page.locator('main').boundingBox();
  expect(main?.width ?? 0).toBeGreaterThan(1000);
});
test('a sheet drops down beside the rail and puts the page back when closed', async ({ page }) => { /* Review Focus 3: open search, its region is right of the rail and within 720 px wide; Escape; scrollY and focus restored */ });
```
  Move `seed`, `open`, `midChapterTwo`, `midChapterThree` and the expectation helpers into `e2e/helpers.ts` so both specs share them.
- [ ] **Step 2: Build and run** `npm run build && npx playwright test --project tablet-flat-1280x720 e2e/tablet.spec.ts`. Expected: FAIL (bottom bar, 440 px main).
- [ ] **Step 3: Implement** the shell decisions above, then the helper changes.
- [ ] **Step 4: Run** `npm run test:e2e` (all four projects). Expected: PASS. The phone-on-its-side project covers Review Focus 5 with the existing checks. If a view fails only at a new size for a reason that belongs to a later task (Guide panes, Checklists, Map), mark that one assertion `test.fixme` with the task number in its title and list it in the report; nothing else may be skipped.
- [ ] **Step 5: Run all four commands, then commit** "Lay the shell out for tablets: a tab rail when wide, a wider column when upright"

---

### Task 3: The Guide in two panes, with "Do this now" kept in view

**Files:**
- Create: `src/components/useStickyPane.ts`, `src/components/useStickyPane.test.ts`
- Modify: `src/components/GuideView.tsx`, `src/components/ChapterPage.tsx`, `src/components/Handbill.tsx`, `src/App.test.tsx`, `e2e/tablet.spec.ts`

**Interfaces:**
- Consumes: `useWide`, `setWide`, `resetLayout` (Task 1); `--rail-w` and the wide shell (Task 2).
- Produces:

```ts
// src/components/useStickyPane.ts
/** Sticky offset for a pane: the header's height when the pane fits below it, otherwise innerHeight − paneHeight (a negative-ish top that sticks it by its bottom edge). Writes it to the element's `--stick-top` custom property; recomputes on the element's resize (ResizeObserver), window resize and header-height changes. A no-op while `enabled` is false. */
export function stickyTop(paneHeight: number, viewportHeight: number, headerHeight: number): number;
export function useStickyPane<T extends HTMLElement>(enabled: boolean): (el: T | null) => void;
```

Decisions (the spec's "Guide (wide)" section is the authority; read it):
- **Home page at wide:** a grid `wide:grid wide:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] wide:gap-8 wide:items-start`. Full width above it: the welcome card and one heading line (title, "You are here, camped at …", the counts and the "About this chapter" toggle on one row at `wide:`; the fold opens below, full width). Left pane: last-chance card, "The story is done", handbill; it is `wide:sticky wide:top-[var(--stick-top)]` with `useStickyPane(isWide)`. Right pane: gate card, loading/error, filters banner, Then and everything after it, in today's order.
- **Phone order unchanged.** Wrappers that only exist for the grid are `contents` below wide (`contents wide:block`), so phones see today's flat column. Where the wide order differs from the phone order (the gate card), use CSS `order` on the phone column or grid placement at wide; the DOM keeps one copy.
- **Other chapters' pages and the gate's page** at wide: one column, `wide:max-w-[720px]`, no panes, no sticky.
- **How to do it** on the handbill starts open when `useWide()` is true at mount, and only once the step's name is showing (`useGuideStep(node)` not null). When the player reveals the name at wide, it opens then. After that the player's open/closed choice stands until the step changes (the handbill is keyed by the step).
- **Jumps** at wide: unchanged; `scroll-padding-top` already clears the header.

- [ ] **Step 1: Write the failing tests**
  - `src/components/useStickyPane.test.ts`: `stickyTop(400, 720, 90)` is `90`; `stickyTop(900, 720, 90)` is `-180`; `stickyTop(630, 720, 90)` is `90` (exactly fits).
  - `src/App.test.tsx`, new describe "the Guide at wide size" (each test calls `act(() => setWide(true))` before render, `resetLayout()` after):
    - "puts Do this now and Then side by side, once each": exactly one "Mark done" button for the bill and one "Then" heading; the bill's `section` and the "Then" heading are not inside the same pane element (two different children of the grid).
    - "opens How to do it on the bill once the name is showing": MID_C2 with the bill's step named → its "How to do it" has `aria-expanded="true"`; with the bill sealed (EARLY_C2) → no "How to do it"; tap the slip → it is there and open.
    - "keeps the chosen chapter and the open folds when the tablet turns" (Review Focus 1): open "Other chapters", pick Chapter I, open its "Look ahead"/finished fold, `setWide(false)`, then `setWide(true)`: heading still "Chapter I", the fold still open, one copy of each control.
    - The DOM spoiler sweep: run the existing "renders nothing locked on the guide view, even with everything expanded" body a second time with `setWide(true)` (an `it.each` over `[false, true]`).
  - `e2e/tablet.spec.ts` (1280 × 720 only):
    - "Do this now is on screen on arrival and stays while Then scrolls": `midChapterTwo()` seed, `#guide`; the bill's "Mark done" is fully in the viewport; scroll the page by 700 px; still fully in the viewport.
    - "a tall Do this now sticks by its bottom edge": find a seed whose bill with How to do it open is taller than 630 px (assert it); scroll to the bottom of the page: "Mark done" is fully in the viewport; scroll back to the top: the bill's headline is in the viewport.
    - "revealing the name keeps the card in view" (Review Focus 2): EARLY_C2-like seed, scroll down 400 px, tap the slip: "Mark done" still fully in the viewport.
    - "a jump lands on a row low in Then" (Review Focus 4): search for a step that sits low in the right pane, pick it: that row is in the viewport, below the header, with class `flash`; the bill's "Mark done" is still in the viewport.
- [ ] **Step 2: Run** `npx vitest run src/components/useStickyPane.test.ts src/App.test.tsx -t "wide"` and the e2e file: FAIL.
- [ ] **Step 3: Implement** `useStickyPane`, then the Guide layout, then the How-to default.
- [ ] **Step 4: Run** the focused tests, then all four commands: PASS. Remove any `test.fixme` from Task 2 that this task owns.
- [ ] **Step 5: Commit** "Put the Guide in two panes on a tablet lying flat, with Do this now kept in view"

---

### Task 4: Checklists side by side

**Files:**
- Modify: `src/components/ChecklistsIndex.tsx`, `src/App.tsx`, `src/App.test.tsx`, `e2e/tablet.spec.ts`

**Interfaces:**
- Consumes: `useWide` (Task 1), `useStickyPane` (Task 3).
- Produces: `ChecklistsIndex({ companion, current }: { companion: Companion; current?: 'complete' | 'hunt' | 'challenges' })`: the row for `current` carries `aria-current="page"`.

Decisions:
- At wide, the four checklist views (`lists`, `complete`, `hunt`, `challenges`) render one grid `wide:grid-cols-[18rem_minmax(0,1fr)] wide:gap-8 wide:items-start`: the index on the left (`sticky`, `useStickyPane`), the list on the right. `#lists` at wide renders `CompletionView` on the right with `current="complete"`; the address stays `#lists`.
- `ListsBack` is not rendered at wide.
- Below wide: exactly as now (`#lists` is the index alone; lists have the back link).
- Long lists may use two columns at wide (builder's call per list); rows keep their order reading down.

- [ ] **Step 1: Write the failing tests**
  - `src/App.test.tsx` "Checklists at wide size" (with `setWide(true)`): at `#lists`, the index's three links and the "What 100% means" heading are both present, the "100% checklists" link has `aria-current="page"`, and there is no "Checklists" back link; at `#hunt`, "Hunting and crafting" is current and the hunting content is present; with `setWide(false)` at `#hunt` the back link is back and the index is gone. The DOM sweep runs at `#lists` at wide (add to the `it.each` of Task 3's sweep).
  - `e2e/tablet.spec.ts`: "Checklists shows the index beside the list": at `#lists`, the index's box is left of the list's heading box and both are in the viewport.
- [ ] **Step 2: Run** them: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** all four commands: PASS.
- [ ] **Step 5: Commit** "Show the checklists beside their index on a tablet lying flat"

---

### Task 5: The Map side by side, and never taller than the screen

**Files:**
- Modify: `src/components/MapView.tsx`, `src/App.test.tsx`, `e2e/tablet.spec.ts`, `e2e/mobile.spec.ts`

**Interfaces:**
- Consumes: `useWide` (Task 1).

Decisions (the spec's "Map (wide)" and "Medium" sections are the authority):
- At wide: grid `wide:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] wide:gap-6 wide:items-start`. Left pane, `wide:sticky wide:top-[var(--header-h)]`: the map frame (`wide:aspect-auto wide:h-[calc(100dvh-var(--header-h)-5.5rem)]`), the pan and zoom row and the help line. Right pane: the pin drawer (and "Nothing left there"), Your ride, Layers, Route bundler, Pin list.
- At wide, tapping a pin when `window.scrollY > 0` scrolls the page to the top (the drawer leads the right pane); the two `frameRef.scrollIntoView` calls (MapView.tsx ~535, ~548) are skipped when wide.
- At medium (not wide): the frame keeps 4:5 but is capped at `calc(100dvh - var(--header-h) - 5.5rem)` tall, centred (width follows from the aspect ratio). Phones under 600 px: unchanged.
- The map's projection already reads the frame's size (`useFrameSize`); no maths changes beyond that.

- [ ] **Step 1: Write the failing tests**
  - `src/App.test.tsx` "the map at wide size" (`setWide(true)`): opens on your camp as now; the pin drawer, Your ride and the pin list are present once each; choosing "Show on map" on a ride stop does not call `scrollIntoView` (spy on `Element.prototype.scrollIntoView`).
  - `e2e/tablet.spec.ts`: "the map stays in view while the list scrolls": `#map`, the frame's box is fully in the viewport; scroll by 600 px; still fully in the viewport; "tapping a pin when scrolled down brings its drawer into view".
  - `e2e/mobile.spec.ts`, every project except wide: "the map is never taller than the screen": the frame's height is at most the viewport height minus the header's height.
- [ ] **Step 2: Run** them: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** all four commands: PASS. No `test.fixme` from Task 2 may remain.
- [ ] **Step 5: Commit** "Keep the map in view beside its lists on a tablet, and no taller than the screen"

---

### Task 6: Rules, docs, and the proof

**Files:**
- Modify: `CLAUDE.md`, `README.md`
- Create: `docs/screenshot-tablet.png`

- [ ] **Step 1: CLAUDE.md.** Rewrite section 2 as the spec's "Rules" says (phone first and unchanged; medium one column at 720; wide rail and two panes from 1,000 × 600; the no-sideways-scroll widths; one DOM, `useWide()` only where CSS cannot; sticky panes by `useStickyPane`; the four e2e sizes; "Portrait only" becomes "both orientations"). Add the one sentence to section 4 about a pane sized to the screen height. Remove no other rule; no story names.
- [ ] **Step 2: README.** One bullet on the tablet layout; a landscape screenshot `docs/screenshot-tablet.png` at 1280 × 720, `deviceScaleFactor: 2`, mid-Chapter II, Guide, with alt text describing it. Look at it before committing.
- [ ] **Step 3: The pixel comparison (one-off).** In a scratch git worktree of the commit that added this plan (the last one before Task 1; `git log --format=%h -1 -- docs/superpowers/plans/2026-12-13-tablet-layout.md`), build and screenshot at 412 × 915 the Guide (mid-Chapter II), `#lists`, `#complete` and `#map`; do the same on the new build; compare pixel by pixel (Playwright's `pixelmatch` via `@playwright/test`'s bundled comparator, or a byte compare of PNGs). Every difference is either none or explained in the report; an unexplained difference is a bug to fix before going on. Scripts and images stay in the scratchpad.
- [ ] **Step 4: The run-through.** At 1280 × 720, 800 × 1232 and 915 × 412, screenshot every screen (Guide home mid-chapter, Guide with How to do it open and tall, another chapter's page, the gate page, Checklists index and each list, Map, both sheets, a first visit) and look at each: nothing clipped, overlapping or under the rail or bar, no sideways scroll, "Do this now" in view at wide. Fix what is wrong with a test where a test can catch it; report anything that would need a design change.
- [ ] **Step 5: Run all four commands, then commit** "Describe the tablet layout"
