# Tablet layout (Samsung Galaxy Tab S7): design

13 December 2026

## Why

The player wants to use the site on a Samsung Galaxy Tab S7 as a second screen:
**lying flat, in landscape, on the sofa beside them while they play on the
TV.** Today the site is a phone column 440 px wide centred on the screen, so
in landscape two-thirds of the tablet is empty, and the installed app is locked
to portrait, so it will not even turn sideways.

**Intent:** glance across at the tablet and see what to do now and how, with
the rest of the chapter, the checklists or the map beside it, without
scrolling the thing you are doing out of sight.

The Tab S7 is about 1,280 × 800 CSS px lying flat and 800 × 1,280 upright
(2,560 × 1,600 at 2× density). Browser and system bars take some of the height,
so the layouts are checked at 1,280 × 720 and 800 × 1,232.

## Goals

- Landscape on the tablet is the main case and gets two-pane layouts.
- Upright on the tablet works well as one wider column.
- Phones are unchanged held upright, and do not break turned sideways (the
  installed app may now rotate on a phone too).
- Everything the site does today still works at every size: nothing is phone
  only or tablet only.

## Non-goals

- No change to content, data, the engine, saved state, backups or the spoiler
  rules.
- No syncing between phone and tablet (progress stays on each device; the
  existing backup and restore moves it across).
- No desktop or mouse-first design beyond "it doesn't break".

## Anti-goals

Any of these makes the work a failure even if it looks right:

- The phone layout at 390 to 440 px changes.
- Anything is rendered twice (one copy for phones, one for tablets, hidden by
  CSS). Hidden copies are still in the DOM: they would double what the spoiler
  sweep has to trust and break the tests' "one control of each name". One DOM,
  arranged by CSS. Where CSS cannot do it, a small media-query hook decides
  *what* renders at wide size (which folds start open, what `#lists` shows
  beside the index, whether the back link renders), never a second copy. The
  hook falls back to the phone layout where `matchMedia` is missing (jsdom).
- A scroll container appears (a pane with its own scrollbar). The page still
  scrolls as one document; panes are arranged with grid and `sticky`, never
  `overflow: auto`.
- Something sticky hides part of itself that the player cannot scroll to.
- Sideways scroll at any supported size.

## Constraints

Everything in CLAUDE.md except the two rules this work replaces on purpose:
"Mobile viewport: 390–440 px" (content capped at 440 px) and "Portrait only".
They are rewritten, not removed (see "Rules"). Touch targets stay 44 × 44 px
with 8 px between; native document scrolling, offline-only, the Spoiler
Firewall, British English and the look and feel all stand.

## Approaches

1. **Widen the column and let it rotate.** Cap the content at about 720 px
   and drop the portrait lock. Cheap, but landscape still shows one column
   with empty sides, and "Do this now" scrolls away as you read down the
   chapter: the thing the player asked to fix.
2. **One responsive layout on one DOM (chosen).** The same components,
   arranged by CSS grid at a "wide" breakpoint: a tab rail, a Guide in two
   panes with "Do this now" kept in view, Checklists and Map side by side with
   their lists. One set of components and one set of tests, swept at more
   sizes.
3. **Separate tablet screens.** Purpose-built tablet components chosen at run
   time. Most freedom, but two copies of every screen to keep in step with the
   spoiler rules and the tests, for one device.

**Chosen: 2.** The player approved it from a sketch on 13 December 2026.

## The design

### Sizes

| Name | When | Layout |
|---|---|---|
| Phone | narrower than 600 px | exactly as today |
| Medium | 600 px and wider, but not "wide" | one column, capped at 720 px, centred; bottom tabs. Tablet upright and phones turned sideways land here |
| Wide | 1,000 px and wider **and** 600 px and taller | tab rail on the left, two panes. Tablet lying flat lands here |

The height condition keeps phones turned sideways (about 915 × 412) out of
the two-pane layout: there is no room for it.

No text is enlarged. On the Tab S7, CSS pixels are already about 13% larger
on the glass than on a typical phone, and the sizes are tuned for the
lamp-lit ledger look. (A change from the sketch, which said "slightly larger
text"; this is my call.)

### Shell (wide)

- **Tab rail.** The three tabs (Guide, Checklists, Map) become a narrow rail
  fixed to the left edge, icon above label as now, each at least 44 × 44, with
  `env(safe-area-inset-left)` padding. It is the same `nav` element as the
  bottom tabs, restyled. The bottom bar is gone at this size, and so is the
  page's bottom padding that made room for it.
- **Header.** Sticky and frosted as now, spanning the width to the right of
  the rail: title, search and backup buttons, progress bar, pinned strip (when
  something is pinned). The progress bar may be wider; nothing else moves.
- **Sheets** (search and filter, backup and restore) drop down in flow under
  the header as now, capped at 720 px and centred in the space right of the
  rail.
- **Footer credit** sits under the right-hand pane.

### Guide (wide)

The home page (the chapter the player is in) has two panes under a full-width
top:

```
 rail │ header ......................................................
      │ [welcome, first visit only]
      │ Chapter II  You are here, camped at …   counts   › About
      │ [gate card, when the guide is still locked]
      │ ┌ left (about 40%) ───────┐  ┌ right (about 60%) ─────────────┐
      │ │ [last-chance card]       │  │ Filtered: … (when filtered)    │
      │ │ [the story is done]      │  │ Then                           │
      │ │ Do this now              │  │ › Show N finished steps        │
      │ │  where to start, map     │  │ ☐ … rows …                     │
      │ │  How to do it (open)     │  │ N more steps … [Look ahead]    │
      │ │  Nearby, for 100%        │  │ › With the gang  › Camp reqs   │
      │ │  [ Mark done ]           │  │ Can be lost in this chapter    │
      │ └──────────────────────────┘  │ N still open in earlier …      │
      │   (stays in view)             │ › Other chapters               │
      │                               └────────────────────────────────┘
```

- **Top, full width, kept short:** the welcome card (first visit only), then
  one heading line: chapter title, "You are here, camped at …", the counts and
  the "About this chapter" fold toggle side by side (the fold opens below the
  line, full width). Nothing else goes above the panes, so on arrival the
  panes start about 160 px below the top of the screen.
- **Left pane:** the last-chance card, "The story is done" and the "Do this
  now" handbill, in that order.
- **Right pane:** the gate card when this chapter's guide is still locked,
  then everything else in today's order: the filters banner, "Then", the
  finished fold, the rows, the ahead line and Look ahead, the gang and camp
  folds, the missables check, the earlier-chapters line, "Other chapters".
  While the guide is loading, the right pane shows "Loading the guide…".
- **"Do this now" always stays in view (my call).** The left pane is `sticky`:
  - when it fits in the screen height below the header, it sticks to the top,
    under the header;
  - when it is taller (an open how-to, the last-chance card above it), it
    sticks by its bottom edge instead: as the player scrolls down, it scrolls
    with the page until "Mark done" reaches the bottom of the screen, then
    stays there; scrolling back up brings its top back into view. Nothing in
    it is ever out of reach, and "Mark done" never leaves the screen once it
    has arrived.
  - Its offset is recomputed whenever its height or the screen changes (a
    small measuring hook setting a CSS variable for `top`; no `overflow`
    rule). Revealing the next mission's name makes the bill grow; it must not
    jump out of view when that happens.
- **On arrival** (no welcome card): the handbill's "Mark done" is fully on
  screen when the left pane fits in the space below the heading line;
  otherwise it comes into view within one screen of scrolling and then stays.
- **How to do it starts open** on the handbill at this size, once the step's
  name is showing (the spoiler rules are unchanged: a sealed step still has no
  how-to in the DOM until tapped). Opened or closed by the player, it stays as
  they left it until the step changes.
- **Other chapters' pages** (no handbill) use a single column capped at
  720 px, beside the rail, as on medium screens. So does the gate's page.
- **Jumps** (search, pins, map) behave as now: the target scrolls into view
  under the header and glows. A jump to the handbill's step lands on the
  handbill.

### Checklists (wide)

- The index sits in a narrow left pane (sticky when it fits, same rule as the
  handbill), the chosen list on the right. The index marks the open list as
  current.
- `#lists` at this size shows the index with the 100% checklists beside it,
  so the right pane is never empty; the address stays `#lists` and the
  Checklists tab stays lit. On phone and medium sizes `#lists` is the index
  alone, as now.
- The "Checklists" back link on each list is not shown at wide size (the index
  is beside it). Not rendered, rather than hidden.
- The lists themselves (100%, Hunting, Challenges) keep their content and
  order; their cards may lay out in two columns where a list is long and its
  rows short (builder's call, per list).

### Map (wide)

- The left pane holds the map frame, the row of pan and zoom buttons and the
  help line under it, and is `sticky` under the header. The frame is as tall
  as the screen below the header less that row (not the 4:5 box it is on
  phones), so the whole pane fits by construction.
- The right pane starts with the pin drawer (the card that appears when a pin
  is tapped, and the "Nothing left there" card), then the ride, layers, route
  bundler and pin list. Tapping a pin while scrolled down scrolls the page to
  the top so the drawer is in view; the map, being sticky, does not move.
- "Show on map" on a ride stop or in the route bundler, and a jump arriving at
  the map from elsewhere, centre the map as now, but do not scroll the page to
  the frame at wide size (it is already in view). The pin list's rows open
  their entry in the Guide or Checklists, as now.
- Pinch, drag, double-tap and the zoom buttons work as now; the map frame is
  still not a scroll container.

### Medium

- One column capped at 720 px, centred; bottom tabs as on phones (the bar can
  span the width; its three tabs stay centred within 720 px).
- The map frame keeps its 4:5 shape but is never taller than the screen below
  the header less its button row (my call: on a phone turned sideways a 4:5
  map would be two screens tall). Phones held upright are unaffected.
- Nothing else changes; "How to do it" starts closed as on phones.

### Things that make room for the bottom bar

At wide size each of these clears the rail instead of the bar: the "ready to
work offline" toast (`src/pwa/OfflineReady.tsx`, fixed above the bar today,
capped at 408 px), the page's `scroll-padding-bottom` for the bar
(`src/index.css`), the footer's and the open-sheet spacer's bottom padding
(`App.tsx`), and the four 440 px caps (`App.tsx` main and footer,
`Header.tsx` inner row and tab list, `Sheet.tsx`). `scroll-padding-left` is
not needed (nothing scrolls sideways).

### Installed app

- The web manifest no longer locks orientation (`orientation: 'any'`), so the
  installed app turns with the device, on tablets and phones alike.

### Rules

CLAUDE.md section 2 is rewritten from "Mobile viewport: 390–440 px" to cover
the three sizes: phone first and unchanged; medium one column at 720; wide
rail and two panes from 1,000 × 600; no sideways scroll at 390, 440, 600, 800,
915 × 412, 1,024 and 1,280; one DOM, arranged by CSS; sticky panes only when
they fit; no scroll containers. "Portrait only" becomes "both orientations".
Section 4 gains one sentence: a pane sized to the screen height
(`calc(100dvh - var(--header-h))`), such as the sticky map, is allowed because
it is not a scroll container; full-height wrappers that hold the main content
are still banned. The "Look and feel" and every other section stand. README's description
gains a line about the tablet layout and a landscape screenshot.

## How it gets checked

- The existing unit, firewall and policy tests pass unchanged; the policy test
  that forbids scroll containers still guards the new layouts. A policy check
  is added that the manifest does not lock orientation.
- Unit tests run with phone layout by default (no `matchMedia` in jsdom). A
  `matchMedia` stub in the test setup lets chosen tests render the wide
  layout, and the App DOM spoiler sweep runs at wide size as well, so what
  only wide shows (the how-to open on arrival, the 100% list beside the
  index) is swept too.
- `e2e/mobile.spec.ts`'s helpers stop assuming 412 × 915 (the swipe's start
  point, the tab bar's bottom edge at 915, the bottom-tab measure in the
  first-screenful test, the sheet tests' swipe distance, the "index fits on
  one screen" skip), and the suite runs as Playwright projects at three more
  sizes:
  tablet lying flat (1,280 × 720), tablet upright (800 × 1,232) and a phone on
  its side (915 × 412): no sideways scroll, a touch swipe scrolls the page
  where it is taller than the screen, sheets never trap it, the header stays
  put, the tabs (bar or rail) stay on their edge, every control is at least
  44 × 44, nothing is fetched elsewhere.
- New checks at tablet lying flat:
  - the rail is on the left edge and there is no bottom bar;
  - on the Guide, "Do this now" and its "Mark done" are fully visible on
    arrival, and still fully visible after scrolling the right pane down by a
    screen (when the handbill fits);
  - with a handbill too tall to fit, nothing of it is out of reach: scrolling
    to the bottom of the page shows its "Mark done";
  - on the Map, the map stays in view while the pin list scrolls;
  - Checklists at `#lists` shows the index and the 100% list side by side.
- The phone checks at 412 × 915 pass unchanged. A one-off pixel comparison,
  run before shipping (not a permanent CI gate, my call), of the Guide,
  Checklists, a list and the Map at 412 × 915 between the current build and
  the new one shows no change, or every difference is explained.
- A run-through with screenshots at 1,280 × 720, 800 × 1,232 and 915 × 412 of
  every screen, looked at, before it ships.

## Calls made after the reviewer's read

Not discussed with the player; each is the choice that loses least.

1. A "Do this now" card taller than the screen sticks by its bottom edge, so
   "Mark done" stays on screen and nothing is out of reach.
2. Above the panes, only one short heading line (and the first-visit welcome);
   the gate card moves to the top of the right pane.
3. On the Map at wide size, the pin drawer leads the right pane, and tapping a
   pin scrolls the page up to it.
4. On medium screens the map is never taller than the screen.
5. The phone layout's "no change" is proven by a one-off before-and-after
   pixel comparison, not a permanent CI gate.

## Left to the builder

- How the sticky offset is measured, so long as it follows the rules above.
- The exact pane widths and gaps, within "about 40/60" for the Guide.
- Whether long lists use two columns at wide size.
- How the map frame's height is set at wide size, so long as the map's own
  pointer and zoom maths keep working.
- The order in which the work lands, so long as every commit passes the four
  commands.
