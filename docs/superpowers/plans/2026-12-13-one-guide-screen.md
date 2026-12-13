# One Guide Screen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Merge the Next, Chapters, Route and Audit screens into one Guide screen, cut the bottom tabs from five to three (Guide, Checklists, Map), and lose nothing on the way.

**Architecture:** A pure module (`src/state/guidePage.ts`) turns the spoiler-safe view plus an open chapter guide into the ordered entries of one chapter's page; the Guide screen renders that with one step row that is the union of today's two. Old screens are retired only after the new one covers them, so every commit passes all four commands. No engine, data or saved-state change.

**Tech Stack:** React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind v4, Vitest + Testing Library, Playwright at 412 × 915.

**Spec:** `docs/superpowers/specs/2026-12-13-one-guide-screen-design.md`. Read it first; its inventory table is the acceptance list.

## Global Constraints

- Everything in `CLAUDE.md`. Run `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` before every commit; all four pass.
- British English in copy, comments, identifiers, commit messages. No mission names, later camps or story events in commit messages, this plan or `CLAUDE.md`.
- 390 to 440 px, no sideways scroll; every control carries `tap` (44 × 44 px); 8 px between targets.
- Native document scrolling only: no `overflow-auto`, `h-screen`, modal, overlay or scroll lock. Folds use `Disclosure` from `src/components/ui.tsx` (closed content is not in the DOM).
- No engine ids in the DOM (no `id`, `data-*`, `aria-*` built from node, decision or chapter ids). React keys are fine.
- Components never import `GRAPH`, `buildGraph`, `evaluate`, `NodeDef` or `src/data/route.ts`. Only `useCompanion.ts` calls `createView()`.
- A hidden name is not in the DOM at all. A step outside the view shows only its kind and number until tapped.
- A label that directly follows a chapter title must not begin with I or V.
- No change under `src/engine/`, to `rdr2_companion_state` (schema 5), to `rdr2_companion_ui`, or to any saved id.
- No new dependency.

## Review Focus

Conditions the spec implies and a player will meet; each has its test in the task named.

1. **The story is finished** (`view.current` is `null`, no chapter `isCurrent`): the Guide opens on the last chapter reached with "The story is done", and the handbill below it still hands out whatever is open. Task 3.
2. **A pinned goal or search result for a step whose chapter guide is gated or was locked again**: it still lands on that step's row, built from the view. Task 4.
3. **The chapter changes under the player** (they tick the step that moves the story on, into a chapter whose guide is gated): the page follows to the new chapter and shows the one-tap gate card. Task 3.
4. **The page the player chose stops existing** (undo of a catch-up, or locking a part again, while on that chapter's page): the Guide falls back to the current chapter, no blank page. Task 3.
5. **Filters hide every row of "Then"**: the handbill stays, and the list says "Nothing here matches your filters." with the banner's Clear. Task 3.

## File Structure

| File | Responsibility | Task |
|---|---|---|
| `src/state/guidePage.ts` (new) | Pure: the entries of one chapter's page, the finished fold, where a jump key lives, open steps in earlier chapters | 1 |
| `src/state/guidePage.test.ts` (new) | Its tests | 1 |
| `src/components/GuideSteps.tsx` (new) | `GuideStep` (the one step row), `HowTo`, `ChoiceBlock`, `Detail` | 2 |
| `src/components/GuideExtras.tsx` (new) | `ErrandRow`, `CompanionRow`, `RequestRow` (moved from `GuideView.tsx`) | 2 |
| `src/components/AuditCard.tsx` (new) | `AuditCard` (moved from `AuditView.tsx`, gains `title`) | 3 |
| `src/components/Handbill.tsx` (new) | `Handbill` (moved from `NextView.tsx`, gains how-to) | 3 |
| `src/components/ChapterPicker.tsx` (new) | `ChapterPicker`, `GateCard` (moved from `GuideView.tsx`) | 3 |
| `src/components/GuideView.tsx` (rewritten) | The Guide screen: which chapter, which page state, composition | 3 |
| `src/components/NextView.tsx`, `RouteView.tsx`, `AuditView.tsx` | Deleted | 4 |
| `src/components/StepRow.tsx` | Keeps `TickButton`, `StepActions` and a plain `StepRow` for the audit card; loses `jumpable` and the where-to-find fold | 4 |
| `src/components/whereToFind.tsx` | Keeps `GuideStepsProvider`, `useGuideStep` (now exported), `MapLink`, `sectionKey`; loses `WhereToFind`, `WhereToFindFold` | 4 |
| `src/components/focus.tsx`, `pins.tsx`, `FilterSheet.tsx` | Step jumps go to the Guide | 4 |
| `src/components/Header.tsx`, `src/App.tsx` | View ids, old addresses, three tabs, no sub-nav | 4, 5 |
| `src/components/ChecklistsIndex.tsx` (new) | `ChecklistsIndex`, `ListsBack` | 5 |
| `src/data/nearby.ts`, `nearby.test.ts` (new) | Pure: unfinished checklist entries near a spot | 6 |
| `src/components/Nearby.tsx` (new) | The "Nearby, for 100%" fold | 6 |
| `src/App.test.tsx`, `e2e/mobile.spec.ts` | Rewritten alongside each task | 2 to 6 |
| `CLAUDE.md`, `README.md`, `docs/screenshot-guide.png` | Describe the new layout | 7 |

Test fixtures, named once here. `stateThrough(id)` and `seeded(state)` already exist in `src/App.test.tsx`; reuse the ids that file and `e2e/mobile.spec.ts` already contain rather than writing new ones:

- `EARLY_C2`: the state in the existing test "says where a step starts, jumps to its pin, and waits for a hidden mission to be shown".
- `MID_C2`: the state in the existing test "filters the route from the sheet and says so on the screen".
- `COLLECTING_C2`: the state in the existing test "takes a collection step straight to its full list on the 100% tab".
- `MID_C3_GATED`: `stateThrough` with the id `e2e/mobile.spec.ts` uses in `midChapterThree()` (Chapter III reached, its gate not opened).
- `FRESH`: `createEmptyState(1)`.
- `STORY_ONLY`: `createEmptyState(1)` with every id of `GRAPH.mainline` in `completed` (the story finished, side steps left open).
- `MID_C4_GATED`: `stateThrough` of the first id in `GRAPH.mainline` whose node's chapter is `'c4'` (two reached chapters, no gate open).

---

### Task 1: The page model

**Files:**
- Create: `src/state/guidePage.ts`
- Test: `src/state/guidePage.test.ts`

**Interfaces:**
- Consumes: `SpoilerSafeView`, `VisibleNode` (`src/engine/graph`); `ResolvedGuide`, `ResolvedStep` (`src/data/chapters`); `Interlude` (`src/data/chapters/types`); `guideExtraId` (`src/data/pinLayers`); `StoryChapter` (`src/data/model`).
- Produces:

```ts
export interface StepEntry {
  readonly type: 'step';
  /** `node:<id>`: the key pins and jumps already use. Never rendered. */
  readonly key: string;
  readonly id: string;
  /** Undefined only for a step outside the view, which is always `ahead`. */
  readonly node: VisibleNode | undefined;
  /** Undefined when the chapter has no open guide. */
  readonly guide: ResolvedStep | undefined;
  readonly done: boolean;
  readonly ahead: boolean;
}
export interface ErrandEntry {
  readonly type: 'errand';
  /** `guideExtraId(chapter, 'interlude', errand.id)`: its saved tick id. */
  readonly key: string;
  readonly errand: Interlude;
  readonly done: boolean;
  readonly ahead: boolean;
}
export type PageEntry = StepEntry | ErrandEntry;

/** One chapter's walkthrough, in the guide's order (route order with no guide). */
export function pageEntries(input: {
  readonly chapter: StoryChapter;
  readonly view: SpoilerSafeView;
  readonly guide: ResolvedGuide | undefined;
  readonly checks: Readonly<Record<string, unknown>>;
  /** The step on the handbill: left out, so it is never listed twice. */
  readonly onHandbill: string | null;
}): PageEntry[];

/** Keys of the finished run at the head of the entries that are not `ahead`; empty unless the run is three or more. */
export function leadingDone(entries: readonly PageEntry[]): ReadonlySet<string>;

export type Whereabouts = 'handbill' | 'list' | 'folded' | 'ahead' | 'gang' | 'requests' | null;
/** Where a jump key is on a chapter's page, so the page can open what is in the way. */
export function locate(
  key: string,
  page: {
    readonly chapter: StoryChapter;
    readonly entries: readonly PageEntry[];
    readonly folded: ReadonlySet<string>;
    readonly onHandbill: string | null;
    readonly guide: ResolvedGuide | undefined;
  },
): Whereabouts;

/** Steps still available in chapters other than the current one: how many, and the first such chapter. */
export function openElsewhere(view: SpoilerSafeView): { readonly count: number; readonly chapter: string | null };
```

Rules `pageEntries` implements (from the spec, "Then" and "What is ahead"):
- With a guide: walk `guide.order`. A step in the view is `ahead: false`; a step not in the view is `ahead: true` with `node: undefined`. An errand is `ahead: false` when it is ticked, or it has no step before it in the order, or the step entry just before it in the order is in the view; otherwise `ahead: true`.
- Without a guide: the view's nodes of that chapter, in view order, all `ahead: false`, `guide: undefined`.
- The `onHandbill` step is omitted in both cases.
- `done` is `node.status === 'done'` for a step, `Object.hasOwn(checks, key)` for an errand.

- [ ] **Step 1: Write the failing tests** in `src/state/guidePage.test.ts`. Build the view with `createView(GRAPH, state)` and the guide with `await loadGuide('c2', {})`; write a local `through(id)` like the one in `App.test.tsx`. Assertions are properties, so no title is spelt out:

```ts
describe('pageEntries', () => {
  it.each(C2_MAINLINE_POINTS)('lists every step of the chapter that is in the view exactly once, after %s', (id) => {
    const view = createView(GRAPH, through(id));
    const entries = pageEntries({ chapter: 'c2', view, guide, checks: {}, onHandbill: null });
    const listed = entries.filter((e) => e.type === 'step' && !e.ahead).map((e) => e.id);
    expect(listed).toEqual(view.nodes.filter((n) => n.chapter === 'c2').map((n) => n.id));
    expect(new Set(entries.map((e) => e.key)).size).toBe(entries.length);
  });
  it('counts the same steps ahead as the view says are upcoming', () => {
    const ahead = entries.filter((e) => e.type === 'step' && e.ahead);
    expect(ahead.length).toBe(view.chapters.find((c) => c.id === 'c2')?.upcomingCount);
    expect(ahead.every((e) => e.node === undefined)).toBe(true);
  });
  it('leaves the step on the handbill out', () => { /* onHandbill = first available id; not in entries */ });
  it('shows an errand once the step before it is in the view, or once it is ticked', () => { /* ahead flips */ });
  it('falls back to the view alone when there is no guide', () => {
    const entries = pageEntries({ chapter: 'c1', view, guide: undefined, checks: {}, onHandbill: null });
    expect(entries.every((e) => e.type === 'step' && !e.ahead && e.guide === undefined)).toBe(true);
  });
  it('lists nothing but entries ahead for a chapter that is not reached', () => { /* FRESH view, c2 guide: every entry of type step is ahead */ });
});
describe('leadingDone', () => {
  it('folds a run of three or more finished entries at the head', () => {});
  it('folds nothing for a run of two', () => {});
  it('stops at the first unfinished entry and ignores entries ahead', () => {});
});
describe('locate', () => {
  it('finds the handbill, a listed row, a folded row, a row ahead, a gang activity and a camp request', () => {});
  it('returns null for a key that is not on this chapter’s page', () => {});
});
describe('openElsewhere', () => {
  it('counts available steps outside the current chapter and names the first chapter', () => {});
  it('is zero for a fresh game', () => expect(openElsewhere(createView(GRAPH, FRESH))).toEqual({ count: 0, chapter: null }));
});
```

`C2_MAINLINE_POINTS` is built the way `App.test.tsx` builds `points` in "the Chapter II guide, open by default".

- [ ] **Step 2: Run** `npx vitest run src/state/guidePage.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the four functions in `src/state/guidePage.ts`. No React, no DOM.
- [ ] **Step 4: Run** `npx vitest run src/state/guidePage.test.ts`. Expected: PASS.
- [ ] **Step 5: Run all four commands, then commit**

```bash
git add src/state/guidePage.ts src/state/guidePage.test.ts
git commit -m "Work out one chapter's page from the view and its guide"
```

---

### Task 2: One step row

The Chapters screen's row becomes the union of it and the Route row. The screens themselves do not change yet; the Chapters screen simply gains what only the Route row had.

**Files:**
- Create: `src/components/GuideSteps.tsx`, `src/components/GuideExtras.tsx`
- Modify: `src/components/GuideView.tsx` (import the moved pieces; delete them here), `src/components/whereToFind.tsx` (export `useGuideStep`)
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: `StepEntry`, `ErrandEntry` (Task 1).
- Produces:

```tsx
// GuideSteps.tsx
export function GuideStep(props: {
  entry: StepEntry;
  /** The chapter's resolved guide, when open: needed for choices. */
  guide: ResolvedGuide | undefined;
  companion: Companion;
  actions: StepActions;
}): JSX.Element;            // an <li>, a jump target for ('guide', entry.key)
export function HowTo(props: {
  step: ResolvedStep;
  node: VisibleNode | undefined;
  guide: ResolvedGuide;
  companion: Companion;
  /** Leave out the start line and its map link (the handbill shows them itself). */
  withoutStart?: boolean;
}): JSX.Element;            // the body of the "How to do it" fold
// GuideExtras.tsx
export function ErrandRow(props: { entry: ErrandEntry; companion: Companion }): JSX.Element;
export function CompanionRow(props: { activity: CompanionActivity; chapter: GuideChapterId; companion: Companion }): JSX.Element;
export function RequestRow(props: { request: CampRequest; chapter: GuideChapterId; companion: Companion }): JSX.Element;
```

What `GuideStep` renders, in order (spec, "The step row"); conditions are today's, taken from `StepRow.tsx` and `GuideStepRow`:
1. `TickButton` when `entry.node`; an empty 44 px spacer otherwise.
2. Kind and number; stamps Missed, Not reached yet (no node), High value and "Start now, finish later" (both only while not done).
3. Title (struck when done), or the sealed slip. Hidden means `isHidden(node)` for a node in the view, `!isRevealed(entry.id)` for one outside it. Slip copy unchanged: "Tap to show mission name" (in view, story mission), "Tap to show who" (grave), "Tap to show this step" (outside the view). Nothing below this line renders while hidden.
4. "Before it: {wait}" while available; the missable deadline (`missableDetail`); `node.missable.note`, `node.valueNote`, `node.collection`, each only while not done.
5. `node.reminders`, then the guide step's reminders that `reminderActive` passes, in `text-sky`.
6. "How to do it" `Disclosure`, only when `entry.guide` and `guide` exist: `HowTo`. It opens itself when a jump lands on the row.
7. `DecisionPicker` when `node.decision`.
8. `PinButton` when `entry.node`.

`HowTo` is today's `StepDetails`, plus two things moved from `whereToFind.tsx`'s `Where`: the strangers' map-marker hint (for `kind === 'stranger'`, under the start line), and, when `useGuideStep(node)?.list` is set, a link "See all {n} in Checklists" that jumps to `{ view: 'complete', section: list.id, key: sectionKey(list.id) }`.

- [ ] **Step 1: Write the failing tests** in `src/App.test.tsx`, in the describe "the Chapter II guide, open by default" (still on the Chapters screen, `go('guide')`):

```tsx
it('gives a step row the route’s notes, its pin and its decision picker', async () => {
  render(<App store={seeded(stateThrough(MID_C2_ID))} />);
  await go('guide');
  const view = createView(GRAPH, stateThrough(MID_C2_ID));
  const waiting = view.nodes.find((n) => n.chapter === 'c2' && n.status === 'available' && n.wait && !n.isNextMain) as VisibleNode;
  const row = screen.getByText(waiting.title).closest('li') as HTMLElement;
  expect(within(row).getByText(`Before it: ${waiting.wait}`)).toBeInTheDocument();
  expect(within(row).getByRole('button', { name: `Pin goal: ${waiting.title}` })).toBeInTheDocument();
  const decided = view.nodes.find((n) => n.chapter === 'c2' && n.decision) as VisibleNode;
  const done = screen.getByText(decided.title).closest('li') as HTMLElement;
  expect(within(done).getByRole('group', { name: decided.decision?.prompt })).toBeInTheDocument();
});
it('puts the strangers’ hint and the collection’s list inside How to do it', async () => { /* COLLECTING_C2: open the fold on the collection step; "See all 30 in Checklists" is there; click → hash #complete */ });
```

If `MID_C2` has no available step with a `wait` or no done step with a decision in Chapter II, pick the nearest existing fixture that has; do not add data.

- [ ] **Step 2: Run** `npx vitest run src/App.test.tsx -t "the Chapter II guide"`. Expected: the two new tests FAIL (no "Before it", no pin button).
- [ ] **Step 3: Move** `ExtraRow`, `InterludeRow` (as `ErrandRow`, taking an `ErrandEntry`), `CompanionRow`, `RequestRow` into `GuideExtras.tsx`, and `Detail`, `StepDetails` (as `HowTo`), `ChoiceBlock`, `reminderActive`, `useExpandOnFocus` into `GuideSteps.tsx`. No behaviour change in this step.
- [ ] **Step 4: Write `GuideStep`** as listed above, and make `GuideBody` in `GuideView.tsx` render the "Recommended order" from `pageEntries({ chapter, view, guide, checks: state.checks, onHandbill: null })` with `GuideStep` and `ErrandRow` (every entry, `ahead` or not, so the screen looks as it does today).
- [ ] **Step 5: Run** `npx vitest run src/App.test.tsx`. Expected: PASS, including every existing spoiler sweep.
- [ ] **Step 6: Run all four commands, then commit**

```bash
git add src/components/GuideSteps.tsx src/components/GuideExtras.tsx src/components/GuideView.tsx src/components/whereToFind.tsx src/App.test.tsx
git commit -m "Give the guide one step row that carries everything both rows did"
```

---

### Task 3: The Guide screen

`#guide` becomes the one-page Guide. The Next, Route and Audit screens and the four-way sub-nav are still there after this task; Task 4 removes them.

**Files:**
- Create: `src/components/Handbill.tsx`, `src/components/ChapterPicker.tsx`, `src/components/AuditCard.tsx`
- Modify: `src/components/GuideView.tsx` (rewritten), `src/components/NextView.tsx` and `src/components/AuditView.tsx` (import the moved components), `src/App.tsx` (pass `home`)
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: Task 1 and Task 2 exports; `recommend`, `preFinaleAudit`, `auditChapter` (`src/engine/recommender`); `openGuides`, `nextGate`, `lastOpenedGate`, `gateLabel`, `GUIDE_CHAPTERS` (`src/data/chapters`); `useGuides`; `CatchUp`, `catchUpParts`; `keepNode`; `useFilters`, `ActiveFilters`; `useLastJump`, `useFocusTarget`.
- Produces:

```tsx
// GuideView.tsx
export function GuideView(props: {
  companion: Companion;
  actions: StepActions;
  /** Goes up by one each time the Guide tab is tapped: back to the current chapter, at the top. */
  home: number;
}): JSX.Element;
// Handbill.tsx
export function Handbill(props: { rec: Recommendation; actions: StepActions; companion: Companion }): JSX.Element;
// ChapterPicker.tsx
export type Page = StoryChapter | 'gate';
export function ChapterPicker(props: { companion: Companion; page: Page; onPick: (page: Page) => void }): JSX.Element;
export function GateCard(props: { gate: GuideChapterId; reached: boolean; onOpen: () => void }): JSX.Element;
// AuditCard.tsx
export function AuditCard(props: { audit: ChapterAudit; actions: StepActions; automatic?: boolean; title?: string }): JSX.Element;
```

Decisions the builder needs:

- **Which page.** The home chapter is `view.current ?? view.chapters.at(-1)?.id ?? 'c1'`. State `picked: Page | null`; `null` means home. A change of `home` sets it to `null` and scrolls to the top. A `focus` with `view === 'guide'` sets it to `focus.chapter`. If `picked` names a chapter that is neither in `view.chapters` nor in `openGuides(state.unlocked)`, or is `'gate'` with no unreached gate left, treat it as `null`. "You are here" needs `view.current`; once the story is finished no page says it.
- **The welcome and catch-up card** keeps its "decided once per visit" state in `GuideView` itself, not in the per-chapter child, so "Caught up" and its undo stay on screen when the page follows the player into the part they caught up to.
- **Page states** are the rows of the spec's table "What a chapter's page shows". The chapter's guide is `guides.get(chapter)` only when `chapter` is in `openGuides(state.unlocked)`. While an open guide is still loading, show "Loading the guide…" (`role="status"`) in place of the page below the heading; if it fails, show the existing alert and the page built from the view alone.
- **Per-chapter state** (finished-fold snapshot, unfolded, Look ahead, which of the gang and camp folds are open) lives in a child keyed by chapter and mounted only once the guide has loaded or is known to be absent, so the snapshot `useState(() => leadingDone(entries))` is taken from the full list. Look ahead starts on only for a chapter not in `view.chapters`.
- **The handbill's step** is `recommend(view, { limit: 1 })[0]`, the top recommendation overall, shown only on the home page (also when `view.complete`, under the "The story is done" card). `onHandbill` for `pageEntries` is its id on the home page and `null` on every other page.
- **Handbill contents**: today's, plus:
  - when `node.chapter` is not the home chapter, a line `Left over from {that chapter's title}` (from `view.chapters`);
  - `PinButton` for the step, top right;
  - when `node.status === 'done'` (the recommendation is a choice to record): `DecisionPicker` for `node.decision` in place of the "Mark done" button;
  - only when `useGuideStep(node)` is not null (in the view, title showing, guide open): the start line and `MapLink` shown open under "Where to find it" as today, and a "How to do it" `Disclosure` holding `<HowTo withoutStart />`.
  The `section` is a jump target for `('guide', nodePin(node.id))` when the step's chapter is the home chapter.
- **A reached chapter whose guide is gated** (not in `openGuides`): the gate card in its reached form, with the button `Open the guide up to here`. It calls `companion.setGate(id, true)` for each closed gate of `GUIDE_CHAPTERS` up to and including this chapter, in order (`setGate` updates state functionally and refuses anything but the next gate, so the loop opens them one after another and can open nothing else). When only this chapter's gate is closed the button keeps today's label, `Open the guide`.
- **Chips**: one per chapter. Chapters in `view.chapters` first (a padlock on one whose guide is gated), then guides opened ahead of the story, then the dashed `Next part` chip only when `nextGate(state.unlocked)` is not in `view.chapters`.
- **Order on the page** is the spec's list 1 to 11. Exact copy:
  - list heading: `Then` (an `h2`);
  - finished fold: `Show {n} finished {step|steps}` (unchanged);
  - ahead line: `{n} more {step|steps} unlock as you go.` and a toggle button `Look ahead` with `aria-expanded`;
  - folds: `About this chapter`, `With the gang ({done} of {n})`, `Camp requests ({done} of {n})`, `Other chapters`;
  - missables card title: `Can be lost in this chapter`;
  - earlier chapters: a button `{n} {step|steps} still open in an earlier chapter`;
  - return: a button `Back to where you are`;
  - empty filtered list: `Nothing here matches your filters.`
  - chip stamps: `You are here`, `Done`, `Under way`.
- **Filters**: a step row is kept when `keepNode(filters, node)`; an errand is kept unless `filters.missableOnly` or `filters.kinds.length > 0`, and is dropped when `filters.hideDone` and it is ticked; the row `useLastJump('guide', filters)` names is always kept. `<ActiveFilters hiddenCount />` sits above "Then". The handbill is never filtered.
- **Arriving by a jump**: on a `focus` for this chapter, call `locate` and open what is in the way: `folded` → unfold; `ahead` → Look ahead on; `gang` / `requests` → open that fold. The row's own `useFocusTarget` then scrolls and glows, and its "How to do it" or "Details" opens (`useExpandOnFocus`, as today).
- **Chapter heading counts**: with a guide, today's line ("{done} of {n} route steps done, {x} of {y} extras ticked"). Without one, "{done} of {n} route steps done" where `n` is the chapter's nodes in the view plus its `upcomingCount`.
- **The missables card** is `auditChapter(view, chapter)` with `title`; omit it when that is `null`, and on the current page while `preFinaleAudit(view)` is showing.

- [ ] **Step 1: Write the failing tests** in `src/App.test.tsx`, new describe "the Guide screen". Each renders with a fixture and `await go('guide')`:

```tsx
it('opens on the chapter you are in, with what to do now and how', async () => {
  // EARLY_C2. Heading "Chapter II"; handbill heading "Next in the story"; no "How to do it" inside the bill while sealed.
  // Tap "Tap to show mission name": the bill now has "Where to find it" and a "How to do it" button; open it: a "Tactics" heading.
});
it('never lists the handbill’s step again under Then', async () => {
  // MID_C2. accessible name of the bill's "Mark done: …" button appears on exactly one button on the page.
});
it('folds finished steps away and keeps a step ticked on screen where it is', async () => {});
it('keeps steps you have not reached out of the page until you look ahead, and sealed after', async () => {
  // MID_C2. No "Not reached yet". Text matches /^\d+ more steps unlock as you go\.$/. Click "Look ahead":
  // "Not reached yet" count equals the number in that line; domText() contains none of the hidden titles.
});
it('shows a reached chapter’s steps and a one-tap gate while its guide is locked', async () => {
  // MID_C3_GATED. Heading "Chapter III"; "Your progress shows you have reached it."; no "How to do it" anywhere;
  // imported stays []. Click "Open the guide": imported is ['c3'] and a "How to do it" button appears.
});
it('opens every reached part up to here with one tap, and nothing past it', async () => {
  // MID_C4_GATED. Click "Open the guide up to here": imported is ['c3', 'c4']; saved state's unlocked has exactly c3 and c4.
});
it('puts the choice on the handbill when the next thing is to record one', async () => {
  // Walk GRAPH.mainline for the first state whose recommend(view, { limit: 1 })[0] has reason 'decision' and a done node
  // (assert one is found). The bill holds a group named by the decision's prompt and no "Mark done" button;
  // pressing an option saves it under state.decisions and the bill moves on.
});
it('says where a leftover on the handbill comes from', async () => {
  // A catch-up state: FRESH, then companion catch-up to part 4 without side steps (use the "Already playing?" card).
  // If the bill's step is not in the home chapter, the bill has text starting "Left over from Chapter".
});
it('shows Chapter I’s steps from Other chapters, and comes back', async () => {
  // MID_C2. Open "Other chapters", press "Chapter I": heading "Chapter I", struck rows, no handbill.
  // "Back to where you are" → heading "Chapter II" and the handbill.
});
it('carries each chapter’s missables check and the gang and camp folds', async () => {});
it('says the story is done and still hands out what is left', async () => {                                                            // Review Focus 1
  // STORY_ONLY: heading of the last chapter, "The story is done", no "You are here", and a bill with "Mark done";
  // ticking it brings up another. With every node ticked: "The story is done" and no bill.
});
it('follows you into the next chapter when the story moves on', async () => {                                                          // Review Focus 3
  // State one story mission short of Chapter III (stateThrough the story mission before the first of 'c3' in GRAPH.mainline,
  // then tick the handbill until view.current would be 'c3'): heading becomes "Chapter III" with the gate card.
});
it('falls back to where you are when the page you chose is gone', async () => {                                                        // Review Focus 4
  // MID_C2: open the gate for the next part (confirm), stay on its page, press "Lock this part again": heading "Chapter II".
});
it('keeps the handbill and says so when filters hide every row', async () => {                                                         // Review Focus 5
  // MID_C2: filter "Only graves" + "Missables only": "Nothing here matches your filters." and the bill's "Mark done" still there.
});
```

Move the existing tests of the describes "spoiler gates" and "the Chapter II guide, open by default" onto the new page: where they press a chapter chip, first open "Other chapters"; where they read every step of the order, first press "Look ahead". `expandAll` already clicks every `button[aria-expanded="false"]`, which now includes "Look ahead", "Other chapters" and the handbill's "How to do it", so the sweeps cover them without change.

- [ ] **Step 2: Run** `npx vitest run src/App.test.tsx -t "the Guide screen"`. Expected: FAIL.
- [ ] **Step 3: Move** `Handbill` to `Handbill.tsx`, `AuditCard` to `AuditCard.tsx` (add `title`), `GateCard` and `LockIcon` to `ChapterPicker.tsx`; point `NextView.tsx` and `AuditView.tsx` at them. Run `npx vitest run src/App.test.tsx`: existing tests still PASS.
- [ ] **Step 4: Add how-to to `Handbill`** and write `ChapterPicker` (chips for `view.chapters` and for open guides not yet reached, the gate chip, the "more parts stay locked" line, "Lock this part again" when `lastOpenedGate(state.unlocked)` is the page shown).
- [ ] **Step 5: Rewrite `GuideView`** as decided above. In `App.tsx` add `const [home, setHome] = useState(0)` and pass `home`; Task 4 wires the tab to it.
- [ ] **Step 6: Run** `npx vitest run src/App.test.tsx`. Expected: PASS.
- [ ] **Step 7: Run all four commands.** `e2e/mobile.spec.ts` needs no change yet; if "every visible control is at least 44 × 44 px" fails on `guide`, fix the control, not the test.
- [ ] **Step 8: Commit**

```bash
git add src/components src/App.tsx src/App.test.tsx
git commit -m "Make the Guide one page: what to do now, how, and the rest of the chapter"
```

---

### Task 4: Retire Next, Route and Audit

**Files:**
- Delete: `src/components/NextView.tsx`, `src/components/RouteView.tsx`, `src/components/AuditView.tsx`
- Modify: `src/components/Header.tsx`, `src/App.tsx`, `src/components/focus.tsx`, `src/components/pins.tsx`, `src/components/FilterSheet.tsx`, `src/components/StepRow.tsx`, `src/components/whereToFind.tsx`, `src/components/GuideView.tsx`, `src/state/filters.ts` (comment only)
- Test: `src/App.test.tsx`, `e2e/mobile.spec.ts`

**Interfaces:**
- Produces:

```ts
// Header.tsx
export const VIEWS = ['guide', 'complete', 'hunt', 'challenges', 'map'] as const;   // 'lists' joins in Task 5
export type ViewId = (typeof VIEWS)[number];
/** The screen an address opens. Old addresses (`next`, `route`, `audit`) and anything unknown open the Guide. */
export function viewFromHash(hash: string): ViewId;
// focus.tsx: 'route' is gone; a step is always jumped to in the Guide.
export type FocusRequest =
  | { readonly view: 'guide'; readonly chapter: StoryChapter; readonly key: string }
  | { readonly view: 'complete'; readonly section: string; readonly key: string }
  | { readonly view: 'challenges'; readonly key: string }
  | { readonly view: 'hunt'; readonly key: string }
  | { readonly view: 'map'; readonly x: number; readonly y: number; readonly key?: string };
```

Decisions:
- `GuideNav` and `GUIDE_SECTIONS` are deleted. The bottom tabs stay five in this task, with the Guide tab's `href` and `views` now `guide`.
- `App.tsx`: `viewFromHash(window.location.hash)`; when the raw hash is `next`, `route` or `audit`, call `history.replaceState(null, '', '#guide')` so the address agrees with the screen. `BottomTabs` takes `onHome: () => void`, called from the Guide tab's `onClick`; `App` passes `() => setHome((n) => n + 1)`.
- `pins.tsx` and `FilterSheet.tsx`: a step's request is `{ view: 'guide', chapter: node.chapter as StoryChapter, key: nodePin(node.id) }`.
- `StepRow.tsx`: remove `jumpable`, the focus target and `WhereToFindFold`; keep the rest for the audit card.
- `whereToFind.tsx`: delete `Where`, `WhereToFind`, `WhereToFindFold` and the file's "Next and Route screens" header comment; keep the provider, `useGuideStep`, `MapLink`, `sectionKey`.
- Copy: `FilterSheet` "Narrow the Guide’s steps and the checklists."; `filters.ts` header comment likewise; `CatchUp.tsx` "tick them on the Route screen" → "tick them in the Guide"; `MapView.tsx` "they’re on the Route screen" → "they’re in the Guide"; `AuditCard.tsx` "They stay listed on the route." → "They stay listed in the Guide."
- `e2e/mobile.spec.ts`, the offline test: it reaches a guide chapter through "Guide sections → Chapters". It now opens `./#guide` with the network off and expects the heading `Then` and a `How to do it` button.
- The e2e seeds have no gate open, so `#guide` under `midChapterThree()` is the reached-but-gated page; that is intended, and it must still be taller than the screen for the swipe check.

Existing tests and their successors (none is dropped):

| Existing test in `src/App.test.tsx` | Becomes |
|---|---|
| `ALL_VIEWS` sweep "renders nothing locked on the %s view" | Same, over the new `VIEWS`; the special case for `next`/`route` becomes: on `guide`, wait for a "How to do it" button |
| "keeps the next story mission’s name out of the DOM until tapped" | Unchanged (the Guide is the landing screen) |
| "filters the route from the sheet and says so on the screen" | Same assertions on the Guide's "Then" list |
| "jumps from a search result to the step and makes it glow" | Lands in the Guide: the Guide tab has `aria-current="page"`, the focused element is an `LI` (or the handbill `SECTION`) containing the label, with class `flash` |
| "pins up to three goals, keeps them across visits, and jumps to them" | Pin from a Guide row; the jump lands on that row |
| "says where a step starts, jumps to its pin, and waits for a hidden mission to be shown" | On the Guide: a listed step's "How to do it" holds the start and "Show on map"; the sealed handbill holds neither until tapped |
| "takes a collection step straight to its full list on the 100% tab" | Task 2's test already covers it; delete this copy |
| "welcomes a new player and catches them up by part number, with an undo", "offers only the parts after the one the player is in" | Unchanged apart from landing on the Guide |

- [ ] **Step 1: Write the failing tests** in `src/App.test.tsx`:

```tsx
describe('old addresses', () => {
  it.each(['next', 'route', 'audit'])('#%s opens the Guide', async (old) => {
    window.location.hash = `#${old}`;
    render(<App store={seeded(stateThrough(MID_C2_ID))} />);
    expect(await screen.findByRole('heading', { name: 'Then' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#guide');
  });
});
it('lands a pinned goal on its row even when that chapter’s guide is locked', async () => {       // Review Focus 2
  // MID_C3_GATED with ui prefs { pins: ['node:<an available c3 node id from the view>'] } seeded under 'rdr2_companion_ui'.
  // Open the strip, press the goal: focused element is an LI in the Guide with class 'flash'; imported is [].
});
it('lands a search result that is behind the finished fold on its row', async () => {});
it('lands the map’s "Open in the guide" on the row, opening a camp fold that is in the way', async () => {
  // MID_C2, go('map'): pick a pin from the detour or camp layer through the pin list, press "Open in the guide":
  // hash #guide, the focused LI has class 'flash' and its "Details" is open.
});
it('comes back to the current chapter when the Guide tab is tapped', async () => {});
```

and in `e2e/mobile.spec.ts`: `const VIEWS = ['guide', 'complete', 'hunt', 'challenges', 'map'] as const;` plus

```ts
for (const old of ['next', 'route', 'audit']) {
  test(`the old address #${old} opens the Guide`, async ({ page }) => {
    await seed(page, midChapterTwo());
    await page.goto(`./#${old}`);
    await expect(page.getByRole('heading', { name: 'Then' })).toBeVisible();
    await expect(page).toHaveURL(/#guide$/);
  });
}
```

- [ ] **Step 2: Run** `npx vitest run src/App.test.tsx`. Expected: the new tests FAIL.
- [ ] **Step 3: Make the changes** listed under Decisions, then rewrite the tests in the table.
- [ ] **Step 4: Run** `npm run typecheck && npx vitest run`. Expected: PASS, and `grep -rn "NextView\|RouteView\|AuditView\|GuideNav\|view: 'route'" src e2e` prints nothing.
- [ ] **Step 5: Run** `npm run build && npm run test:e2e`. Expected: PASS.
- [ ] **Step 6: Commit**

```bash
git add -A src e2e
git commit -m "Retire the Next, Route and Audit screens now the Guide does their work"
```

---

### Task 5: Three tabs, a Checklists index and a quieter header

**Files:**
- Create: `src/components/ChecklistsIndex.tsx`
- Modify: `src/components/Header.tsx`, `src/App.tsx`, `src/components/pins.tsx`
- Test: `src/App.test.tsx`, `e2e/mobile.spec.ts`

**Interfaces:**
- Produces:

```ts
// Header.tsx
export const VIEWS = ['guide', 'lists', 'complete', 'hunt', 'challenges', 'map'] as const;
export type TabId = 'guide' | 'lists' | 'map';
export const TABS: readonly { id: TabId; label: string; href: ViewId; views: readonly ViewId[] }[] = [
  { id: 'guide', label: 'Guide', href: 'guide', views: ['guide'] },
  { id: 'lists', label: 'Checklists', href: 'lists', views: ['lists', 'complete', 'hunt', 'challenges'] },
  { id: 'map', label: 'Map', href: 'map', views: ['map'] },
];
// ChecklistsIndex.tsx
export function ChecklistsIndex(props: { companion: Companion }): JSX.Element;
/** The link back to the index, at the top of the 100%, Hunting and Challenges screens. */
export function ListsBack(): JSX.Element;
```

Decisions:
- Bottom tabs: `grid-cols-3`; the `lists` tab uses today's `complete` icon; the `hunt` and `challenges` icons are deleted.
- `ChecklistsIndex`: an `h2` "Checklists", then three `<a>` rows (each `tap`, full width, ruled off, not boxed):

| Link name | `href` | One line | Progress |
|---|---|---|---|
| `100% checklists` | `#complete` | "Legendary animals, hideouts and collectibles." | `doneCount(items, state)` of `items.length`, over `openItems` of every non-challenge section that `isChapterOpen` passes |
| `Hunting and crafting` | `#hunt` | "Pelts to keep, satchels, talismans and trinkets." | crafted of open: `openSatchels(state)` and `openTrinkets(state)`, ticked by `satchelCheckId` / `trinketCheckId` |
| `Challenges` | `#challenges` | "Nine categories, ten ranks each." | `doneCount` of `openItems` for the challenges section, out of all its ranks (as the Challenges screen counts); "Opens with the next part of the guide." when it is not open |

  Progress reads `{done} of {n}`, with the same thin brass bar the Challenges screen uses.
- `ListsBack`: `<a href="#lists" className="tap …">` with a left chevron and the text `Checklists`. `App.tsx` renders it above `CompletionView`, `HuntView` and `ChallengesView`.
- `PinnedStrip` returns `null` when `pins.length === 0`; the "Tap the pin beside any step…" hint is deleted, and the comment on `DEFAULT_UI` in `src/state/uiPrefs.ts` is brought up to date (no stored value changes). The existing pinned-goals tests pin a goal before they look for the strip.
- Copy that names a screen: `MapView.tsx` "Open in 100%" → "Open in checklists" ("Open in hunting" and "Open in challenges" stay); `CompletionView.tsx` "on the Challenges tab" → "in Challenges".

- [ ] **Step 1: Write the failing tests**

```tsx
describe('tabs', () => {
  it('has three: Guide, Checklists and Map', () => {
    render(<App store={seeded(FRESH)} />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['Guide', 'Checklists', 'Map']);
    expect(screen.queryByRole('navigation', { name: 'Guide sections' })).toBeNull();
  });
  it('opens Checklists on an index and each list from it, with a way back', async () => {
    // go('lists'): links "100% checklists", "Hunting and crafting", "Challenges", each with text matching /\d+ of \d+/.
    // Click "Challenges": hash #challenges, Checklists tab aria-current="page", link "Checklists" present; click it: hash #lists.
  });
  it('counts only what is open on the index', async () => { /* FRESH: domText() has no title of a section whose unlock is not open */ });
});
it('shows no pinned strip until something is pinned', async () => {
  render(<App store={seeded(stateThrough(MID_C2_ID))} />);
  expect(screen.queryByRole('button', { name: /Pinned goals/ })).toBeNull();
  await user.click(screen.getAllByRole('button', { name: /^Pin goal: / })[0] as HTMLElement);
  expect(screen.getByRole('button', { name: /Pinned goals/ })).toBeInTheDocument();
});
```

In `e2e/mobile.spec.ts`: `VIEWS` gains `'lists'`. The index fits on one screen, so in "every tab at 412 × 915" and "the page scrolls on every tab after a sheet has been opened and closed" call `expectSwipeScrolls` only when `view !== 'lists'`; every other check still runs on it. Add `lists` to the 390 and 440 px loop.

- [ ] **Step 2: Run** `npx vitest run src/App.test.tsx -t "tabs"`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run all four commands.** Expected: PASS.
- [ ] **Step 5: Commit**

```bash
git add -A src e2e
git commit -m "Three tabs: put the reference lists behind one Checklists index"
```

---

### Task 6: Nearby, for 100%

Stands alone. If it is cut, the rest is complete.

**Files:**
- Create: `src/data/nearby.ts`, `src/data/nearby.test.ts`, `src/components/Nearby.tsx`
- Modify: `src/components/Handbill.tsx`
- Test: `src/data/nearby.test.ts`, `src/App.test.tsx`

**Interfaces:**
- Produces:

```ts
// src/data/nearby.ts
export const NEARBY_RADIUS = 400;   // world units: a town's own pickups, not the next town's
export const NEARBY_LIMIT = 5;
export interface NearbyEntry {
  readonly item: ChecklistItem;
  readonly section: ChecklistSection;
  readonly distance: number;
}
/** Unfinished checklist entries close to `origin`, nearest first. Only entries the Checklists tab would show. */
export function nearbyEntries(
  origin: Spot,
  unlocked: Readonly<Record<string, number>>,
  checks: Readonly<Record<string, unknown>>,
): NearbyEntry[];
// src/components/Nearby.tsx
export function Nearby(props: { origin: Spot; companion: Companion }): JSX.Element | null;
```

Decisions:
- Source: `SECTIONS` from `src/data/completion` without the `challenges` section. The memorial list is not read.
- An entry qualifies when `isChapterOpen(unlocked, section.unlock)`, `isChapterOpen(unlocked, item.unlock)`, `item.spot` is set, it is not in `checks`, and `Math.hypot` between `spotXY(origin)` and `spotXY(item.spot)` is at most `NEARBY_RADIUS`. Sort by distance, then `item.id`; take `NEARBY_LIMIT`.
- `Nearby` returns `null` for an empty result. Otherwise a `Disclosure` labelled `Nearby, for 100% ({n})` holding the line "Optional. None of these is needed to carry on with the story." and one row per entry: `CheckButton` (label `item.name`, toggling `companion.check(item.id, …)`), the section title in italic, the name, and `MapLink` with `pinKey={checkPin(item.id)}`. A row ticked while the fold is open stays, struck, until the fold is closed (take the list once per opening).
- `Handbill` renders `<Nearby origin={step.start.spot} />` under "How to do it" only when `useGuideStep(node)` is not null and `step.start.spot` is set.

- [ ] **Step 1: Write the failing tests** in `src/data/nearby.test.ts`:

```ts
const VALENTINE: Spot = { place: 'valentine' };
it('lists nothing from a chapter that is not open', () => {
  for (const e of nearbyEntries(VALENTINE, {}, {})) {
    expect(isChapterOpen({}, e.section.unlock) && isChapterOpen({}, e.item.unlock)).toBe(true);
  }
});
it('lists nothing ticked, nothing without a place and nothing from Challenges', () => {});
it('keeps to the radius and the limit, nearest first', () => {
  const found = nearbyEntries(VALENTINE, {}, {});
  expect(found.length).toBeGreaterThan(0);
  expect(found.length).toBeLessThanOrEqual(NEARBY_LIMIT);
  expect(found.every((e) => e.distance <= NEARBY_RADIUS)).toBe(true);
  expect(found.map((e) => e.distance)).toEqual([...found.map((e) => e.distance)].sort((a, b) => a - b));
});
it('finds a town’s own pickups and not the next town’s', () => {
  const near = new Set(nearbyEntries(VALENTINE, {}, {}).map((e) => e.item.id));
  for (const e of nearbyEntries({ place: 'strawberry' }, {}, {})) expect(near.has(e.item.id)).toBe(false);
});
it('moves on to the next nearest once one is ticked', () => {});
```

and in `src/App.test.tsx`:

```tsx
it('offers nearby pickups on the handbill as optional, and never while the step is sealed', async () => {
  // A Chapter II state whose top recommendation is not the next story mission and starts in a town
  // (search the mainline points for one; assert the precondition in the test).
  // Bill has a button matching /^Nearby, for 100% \(\d\)$/; open: "Optional. None of these…"; tick the first:
  // its id is in the saved state's checks. With EARLY_C2 (sealed bill): no such button.
});
```

- [ ] **Step 2: Run** `npx vitest run src/data/nearby.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** `nearby.ts`, then `Nearby.tsx`, then the line in `Handbill.tsx`.
- [ ] **Step 4: Run all four commands.** The spoiler sweeps open the new fold by themselves; they must still pass.
- [ ] **Step 5: Commit**

```bash
git add src/data/nearby.ts src/data/nearby.test.ts src/components/Nearby.tsx src/components/Handbill.tsx src/App.test.tsx
git commit -m "Offer nearby 100% pickups on the step in hand, as optional"
```

---

### Task 7: Documents, then the proof

**Files:**
- Modify: `CLAUDE.md`, `README.md`
- Create: `docs/screenshot-guide.png`; delete `docs/screenshot-next.png`

- [ ] **Step 1: `CLAUDE.md`.** Section 2, the "Layout" bullet: three bottom tabs (Guide, Checklists, Map); the Guide is one page per chapter; Checklists opens on an index of three lists; the pinned strip shows only when something is pinned. Section 6: "Where to find it on the Next and Route screens" becomes the handbill's and step row's "How to do it", with the same rule (open guides only, a step in the view with its title showing; a hidden step gets nothing); add that "Nearby, for 100%" follows the same rule and `isChapterOpen`. "Look and feel": the stamp after a chapter title is "Under way", never "In progress". Remove no rule. Two wording changes: the handbill is "the Guide's handbill", not "the Next screen's"; and in the spoiler gates paragraph, after "strictly in order": "one tap may open a reached chapter's gate together with the reached ones before it".
- [ ] **Step 2: `README.md`.** Rewrite the "Built for one hand", "Recommended next", "Where to find it" and "Chapter guides" bullets for the one Guide screen and three tabs; update the image and its alt text.
- [ ] **Step 3: Screenshot.** With `npm run preview` running, a Playwright script at 390 px wide, `deviceScaleFactor: 2`, seeded mid-Chapter II, saves the Guide's first screenful to `docs/screenshot-guide.png`.
- [ ] **Step 4: The run-through.** A Playwright script (kept in the scratchpad, not the repository) at 412 × 915 with touch, saving a full-page screenshot of each of these, each then opened and looked at:

  1. a first visit;
  2. mid-chapter, top of the Guide: the handbill is on the first screenful;
  3. the same with "How to do it", "Look ahead", "With the gang", "Camp requests" and "Other chapters" open;
  4. the first step of a chapter whose guide is still gated (`MID_C3_GATED`);
  5. the last-chance card (a state whose next story mission is the chapter's point of no return);
  6. the story finished;
  7. Chapter I's page;
  8. `#lists`, then each list with its link back;
  9. a v3 backup restored (the e2e test's steps), then the Guide;
  10. `#next`, `#route`, `#audit`;
  11. search → a step; pinned goal → a step; a map pin's "Open in the guide".

  For each: nothing clipped or overlapping, no sideways scroll, no control under the tab bar, nothing named that the state has not reached.
- [ ] **Step 5: The inventory.** Open the spec's table "Inventory: where everything goes" and, row by row, find the thing in the running build. Any row that cannot be found is a bug: fix it with a test before going on.
- [ ] **Step 6: Run all four commands.** Expected: PASS.
- [ ] **Step 7: Commit**

```bash
git add CLAUDE.md README.md docs/screenshot-guide.png
git rm docs/screenshot-next.png
git commit -m "Describe the one-screen Guide and the three tabs"
```
