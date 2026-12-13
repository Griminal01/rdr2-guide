# One Guide screen, three tabs: design

13 December 2026

## Why

The site is a guided walkthrough, but it asks the player to choose between
eight screens before it guides them anywhere. Three of those screens (Next,
Chapters, Route) show the same steps three ways, and each one lacks something
the others have, so there is no single right screen to play from:

| Screen today | Only place that has | What it lacks |
|---|---|---|
| Next | the one step to do now; the last-chance warning before a chapter ends; the first-visit welcome and catch-up | how to do a step; "Stop and do this" errands; camp requests; gang activities |
| Chapters | how to do every step; errands; camp requests; gang activities; the spoiler gates | opens at the top of a very long page every time; a long run of sealed "Not reached yet" rows; no last-chance warning; no pin button; no "Before it" wait; none of the route's own notes on a step |
| Route | the pin button; the "Before it" wait; the route's notes on a step; Chapter I's steps; the target of every search result and pinned goal | how to do a step; everything else |
| Audit | every reached chapter's missables on one page | it is a check the player has to remember to go and make |

The player who asked for this plays from Chapters, which is a fair choice and
still means scrolling past finished steps each visit and never seeing the
last-chance warning.

**Intent:** open the site mid-game, see what to do now and how, tick it, carry
on, without choosing a screen.

## Goals

- One Guide screen that does everything Next, Chapters, Route and Audit do.
- Three bottom tabs instead of five, and no sub-navigation under any of them.
- Nothing that exists today is lost. The inventory at the end of this document
  lists every feature and where it goes; the build is not finished until every
  row of it is ticked off.
- Going for 100% stays possible without becoming the main line: optional
  pickups are offered where the player already is, marked optional, and never
  put in front of the story.

## Non-goals

- No change to the route, the guides, the checklists or any other data.
- No change to the engine, the saved state or its schema (still 5), backups or
  migrations.
- No redesign of the Map, the 100% lists, Hunting or Challenges themselves.
  They keep their contents; only how the player reaches them changes.
- No change to the look: it stays the ledger read by lamplight in CLAUDE.md.

## Anti-goals

Any of these makes the work a failure even if it looks right:

- Something the player could see or do before is gone or harder to reach.
- Anything hidden reaches the DOM that does not reach it today. No spoiler
  rule in CLAUDE.md section 6 is loosened; each one is carried over as it is.
- Saved progress, pinned goals or an old backup stops working.
- A scroll container, an overlay, a modal or a scroll lock appears.
- An old address (`#next`, `#route`, `#audit`) lands on an empty page.

## Constraints

Everything in CLAUDE.md, in particular: 390 to 440 px, 44 px targets, native
document scrolling, no runtime requests, the Spoiler Firewall and spoiler
gates, British English, and the rule that a label following a chapter title
must not begin with I or V (so the list under a chapter title is never headed
"In order").

## Approaches

1. **Relabel and signpost.** Keep all eight screens, rename the tabs and add a
   "start here" note. Cheapest, and the tests barely move. It does not fix the
   problem: the player still has three versions of the same list and has to
   learn which one holds what.
2. **Keep Next as home and Chapters beside it; fold Route and Audit into
   them.** Two screens instead of four. The player still has to know that
   "what to do" and "how to do it" live in different places, which is the
   confusion they reported.
3. **One Guide screen; reference lists behind one Checklists tab; Map.**
   Three tabs. More work, because the two step rows and four screens have to
   be merged without dropping anything, and every jump that pointed at Route
   has to point at the Guide.

**Chosen: 3.** The player approved it from a sketch on 13 December 2026. It is
the only one that removes the choice of screen.

## The design

### Tabs and addresses

Bottom tabs: **Guide**, **Checklists**, **Map**.

| Address | Screen | Tab lit |
|---|---|---|
| `#guide` (and no hash) | Guide | Guide |
| `#lists` | Checklists index | Checklists |
| `#complete` | 100% lists, as now | Checklists |
| `#hunt` | Hunting, as now | Checklists |
| `#challenges` | Challenges, as now | Checklists |
| `#map` | Map, as now | Map |
| `#next`, `#route`, `#audit` | the Guide (old addresses still work) | Guide |

The site opens on the Guide. The four-way sub-navigation is removed.

### The Guide screen

One page for one chapter. It opens on the chapter the player is in, and
tapping the Guide tab always comes back to that chapter, at the top.

```
 [New here? + Already playing?]        first visit only
 Chapter II
 You are here, camped at ...           3 of 40 steps done, 0 of 28 extras
 > About this chapter                  intro, how long, where to roam, honour
 [Last chance: before you start ...]   only before the point of no return
 +- Do this now ------------------------------+
 | Story mission 10                           |
 | Next in the story                          |
 | [seal] Tap to show mission name            |
 | Next day, then play it.                    |
 | Where to start + Show on map               |
 | > How to do it                             |
 | > Nearby, for 100% (3)                     |
 | [ Mark done ]                              |
 +--------------------------------------------+
 Then
 > Show 6 finished steps
 [ ] Stranger   (its name)           [pin]
     > How to do it
 [ ] Stop and do this: buy the ...
 34 more steps unlock as you go.  [Look ahead]
 > With the gang (0 of 9)
 > Camp requests (0 of 19)
 Can be lost in this chapter           the chapter's missables check
 2 steps still open in earlier chapters
 > Other chapters
```

Top to bottom:

1. **Welcome and catch-up.** As on Next today: first visit only, unchanged.
2. **Chapter heading.** Title in the display face, "You are here, camped at …"
   on the current chapter ("Camp at …" on another), and the two counts the
   Chapters screen shows (steps done, extras ticked).
3. **About this chapter.** A closed fold holding the guide's introduction and
   the three facts from Next (how long it lasts, where to roam, honour). Closed
   so "Do this now" is on the first screenful.
4. **Last-chance warning.** The automatic pre-finale card from Next, unchanged,
   above "Do this now".
5. **Do this now.** The handbill from Next: kind, headline, the step (sealed if
   it is the next story mission), why, the extras lines, and "Mark done". It
   holds the top recommendation overall, in the engine's fixed order, so a
   step about to be lost in an earlier chapter still comes first; when the
   step belongs to another chapter the card says "Left over from" and that
   chapter's title. It gains what the player used to leave the screen for:
   - where the step starts and "Show on map", shown open, as now;
   - **How to do it**, a fold on the card with the same contents as the
     Chapters screen (given by, tactics, choices, loot, what is gone for good,
     while you're near, reward);
   - **Nearby, for 100%**, described below;
   - the step's pin button, and its decision picker. When the recommendation
     is a finished step whose choice is not recorded yet, the picker stands
     where "Mark done" would (today that button does nothing in this case).
   While the step's name is sealed (the next story mission, until the player
   taps it or has switched on "show mission names" in the backup sheet), none
   of the three is on the card or in the DOM, exactly as "Where to find it"
   behaves today: where a step starts can give it away. One tap on the slip
   brings all three.
   When the story is finished, the "story is done" card stands above the
   handbill, and the handbill carries on handing out whatever is still open,
   one step at a time: that is the clean-up for 100%.
   The handbill shows only on the home page: the chapter the player is in, or
   the last chapter once the story is finished (where no chapter says "You are
   here").
6. **Then: the rest of the chapter, in the guide's order.** One list, one kind
   of row (see "The step row"). It holds:
   - the steps of this chapter that are in the spoiler-safe view;
   - the "Stop and do this" errands, each where the guide puts it, shown once
     the step just before it in the guide's order is in the view (or it is the
     first entry, or it is ticked);
   - not the step currently on the handbill, so no step is in the walkthrough
     twice. On any other chapter's page that step is listed as usual, and a
     jump to a step always goes to its own chapter's page. (The missables check at the foot of the page repeats the missable
     steps still open, on purpose, as the Audit screen does today; a jump
     never lands there.)
   Finished entries at the head of the list, as they stood when the screen
   opened, are folded behind "Show N finished steps" (the Route screen's rule:
   runs of three or more, and a step ticked while the screen is open stays
   where it is).
7. **What is ahead.** One line, "N more steps unlock as you go", with a
   **Look ahead** button when this chapter's guide is open. Look ahead shows
   every remaining entry of the guide in order, exactly as the Chapters screen
   does today: an unreached step is its kind and number, a "Not reached yet"
   stamp and a sealed "Tap to show this step". It is off each time the screen
   opens, and is remembered per chapter only for the visit.
8. **With the gang** and **Camp requests.** The two sections from Chapters,
   each a closed fold whose label carries its count ("0 of 9"). Rows unchanged.
9. **Can be lost in this chapter.** The Audit screen's card for this chapter,
   headed "Can be lost in this chapter" instead of repeating the chapter's
   title, so every chapter's page carries its own check. Left out while the
   automatic last-chance card (item 4) is showing the same thing.
10. **Earlier chapters.** On the current chapter's page only: when steps are
    still open in chapters before it, one line saying how many, which opens
    that chapter's page.
11. **Other chapters.** A closed fold holding the chapter chips: every chapter
    the player has reached (Chapter I included), every guide they have opened,
    and the next gate as a dashed, padlocked "Next part" (or its title once
    reached). A chapter has one chip: a reached chapter whose guide is still
    gated shows its title with a padlock, and the dashed "Next part" chip
    appears only for a gate the player has not reached. A chip's stamp reads "You are here", "Done" or "Under way",
    never "In progress": the stamp follows a chapter title directly. Below the chips, the "N more parts stay locked" line and, where
    it applies, "Lock this part again".

### What a chapter's page shows, by where the player stands

| The chapter is… | The page shows |
|---|---|
| the one the player is in, guide open | everything above |
| reached (the one the player is in, or an earlier one), guide still gated | the page built from the view alone (no how-to, no errands, no camp sections, no look ahead), with the gate card under the heading in its "your progress shows you have reached it" form. One tap, "Open the guide up to here", opens this chapter's gate and any closed gate before it, in order; every one of them is a chapter the player has reached, so nothing unreached opens. This is the usual state after restoring an old backup, which arrives with no gates open |
| reached, with no guide (Chapter I) | heading, its steps from the view, its missables check |
| an earlier one, guide open | everything but the handbill and the welcome, plus "Back to where you are" |
| not reached, guide opened ahead | as the Chapters screen today: the note "You have not reached this part yet", the whole order shown with every step sealed (Look ahead is on, since opening the gate was the player's say-so), plus "Back to where you are" |
| the next gate | the gate card, with its two-step confirmation when not reached, plus "Back to where you are" |

If the story moves the player into a new chapter while they are on the current
chapter's page, the page follows them. If they had chosen another chapter, it
stays put.

### The step row

One row replaces the Route row and the Chapters row. It carries the union of
the two, so nothing either showed is lost:

- the tick box (not for a step outside the view);
- kind and number, and the stamps: Missed, Not reached yet, High value, Start
  now and finish later;
- the title, or the sealed slip while it is hidden (the next story mission, a
  grave, an unreached step), with the same accessible names as now;
- "Before it: …" while the step is available;
- the missable deadline, the missable note, the high-value note and the
  collection note, each under the same conditions as the Route row;
- the route's reminders and the guide's reminders, in sky;
- **How to do it**, when the chapter's guide is open, the step is in it and
  its title is showing. A hidden step gets no fold at all. Its contents are
  the Chapters screen's, with two things moved in from "Where to find it": the
  hint about strangers' map markers, and, for a step that starts a collection,
  "See all N in Checklists";
- the decision picker, once the step is done, as on the Route row. A choice in
  the guide that is the same decision reads and writes the same record, as it
  does today;
- the pin button, for a step in the view.

The separate "Where to find it" fold goes: where a step starts is the first
thing inside "How to do it", and is shown open on the handbill.

### Nearby, for 100%

The player is going for 100% "if possible, but not if it's too much work". So
the Guide offers the optional pickups without making them part of the route.

A fold on the handbill, shown only when it has something in it: the unfinished
checklist entries that lie close to where the step on the handbill starts.

- Entries come from the 100% lists (not Challenges, and not the memorial
  list). An entry is listed only if its list and the entry
  itself are open under the existing rule (`isChapterOpen`), it has a place,
  and it is not ticked.
- "Close" is straight-line distance between the two places from the
  gazetteer. At most five, nearest first.
- Each row: a tick, the list's name, the entry's name, and "Show on map".
- One line above them: "Optional. None of these is needed to carry on with
  the story."
- The step on the handbill must be in the view with its title showing and have
  a place of its own; otherwise there is no fold.

This is the last thing to build and stands alone: the rest of the design is
complete without it.

### Checklists

`#lists` is a short index, not a list:

- three large rows, **100% checklists**, **Hunting and crafting**,
  **Challenges**, each with one line saying what it is for and its progress
  (entries ticked of entries open; satchels and trinkets crafted of those
  open; ranks done of all ninety), counted the way each screen's own heading
  counts them;
- each row opens its screen, which is unchanged apart from a "Checklists" link
  back at its top.

Tapping the Checklists tab always opens the index.

### Header

- The pinned goals strip is shown only when something is pinned (or a pin is
  out of view and has to be counted). With no pins it takes no room. Its
  behaviour once shown is unchanged.
- Title, search, backup and the progress bar are unchanged.

### Jumps, search, pins and filters

- A step is jumped to in the Guide: search results, pinned goals and the map's
  "Open in the guide" all go to that step's chapter page. Arriving selects the
  chapter, opens whatever is in the way (the finished fold, the gang or camp
  fold, look ahead if the step is outside the view), opens the row's own
  "How to do it" or "Details" as a jump into the Chapters screen does today,
  and then scrolls and glows as now. If the step is the one on the handbill of
  the page arrived at, the handbill is the target. A row jumped to stays
  listed even when a filter would hide it, until the filters change.
- Jumps need Chapter I as a destination now, since its steps live in the Guide.
- Filters narrow the Guide's "Then" list (and the 100% and Challenges lists, as
  now), with the same "Filtered: …" banner. The handbill is never filtered.
  The sheet's wording changes from "the Route" to "the Guide".
- Copy that names a screen changes to match: "See all N on the 100% tab"
  becomes "See all N in Checklists"; the catch-up note and the map's ride
  note say "in the Guide" where they say "on the Route screen"; the missables
  card says missed steps "stay listed in the Guide"; the 100% breakdown says
  "in Challenges" where it says "on the Challenges tab".
- The catch-up card ("Caught up", with its undo) stays on screen when the
  page follows the player into the part they caught up to.

### Documents and tests that describe the old layout

- CLAUDE.md section 2 (five tabs, four Guide screens), section 6 ("Where to
  find it" on the Next and Route screens) and "Look and feel" ("the Next
  screen's handbill") are rewritten to describe this layout. No rule is
  removed. One is spelt out: a gate still opens only on the player's tap and
  strictly in order, and one tap may open a reached chapter's gate together
  with the reached ones before it.
- The README, if it describes the screens.
- `src/App.test.tsx` and `e2e/mobile.spec.ts` name the old screens throughout
  and are rewritten for the new ones. Every existing test keeps a successor
  that checks the same thing; none is deleted without one.

## How it gets checked

"Make sure it works and doesn't miss anything" is part of the brief.

- `npm run typecheck`, `npm run test`, `npm run build` and `npm run test:e2e`
  all pass, as CLAUDE.md requires.
- The DOM spoiler sweep runs on every new screen with every fold opened,
  Look ahead and the "Nearby" fold included (they are ordinary folds, so the
  sweep's "open everything" reaches them), and the test that no gated guide is
  loaded before its gate still passes.
- New tests, at least:
  - the Guide opens on the current chapter with "Do this now" and its how-to;
  - an old address opens the Guide;
  - a chapter reached but still gated shows its steps and the one-tap gate;
  - Chapter I shows its steps;
  - a search result, a pinned goal and a map pin each land on the right row,
    including one behind the finished fold and one in a camp fold;
  - a step is never both on the handbill and in "Then";
  - an unreached step is not in the DOM until Look ahead, and still sealed
    after it;
  - the pinned strip is absent with no pins;
  - "Nearby, for 100%" lists nothing from a closed chapter and nothing ticked.
- A run-through at 412 × 915 in a real browser, with screenshots looked at, of:
  a first visit; mid-chapter; the first step of a chapter whose guide is still
  gated; the last-chance warning; the story finished; an old backup restored;
  each of the three old addresses.
- The inventory below is walked row by row against the finished build.

## Calls made while writing this up

Not discussed with the player; each is the choice that loses least. Say so if
any is wrong.

1. The handbill holds the top recommendation overall, not the top one in the
   chapter shown, so the engine's order (what is about to be lost comes
   first) is untouched.
2. Once the story is finished the handbill keeps going with whatever is open.
3. One tap opens every reached chapter's guide up to the one shown, instead
   of one tap per chapter.
4. "After that" (the next five recommendations) goes; the chapter in order
   takes its place.
5. The missables check keeps its own tickable rows, so a missable step can be
   on the page twice: once in the walkthrough, once in the check.

## Left to the builder

- How the components are split and named, and which existing ones are kept,
  merged or retired.
- The exact cut-off distance for "Nearby" (start from one that lists a town's
  own pickups and not the next county's, and pin it with a test).
- The wording of new labels, within the rules above.
- Whether old addresses are rewritten in the address bar or simply answered.
- The order in which the work lands, so long as every commit passes the four
  commands.

## Inventory: where everything goes

| Today | In the new layout |
|---|---|
| **Header** | |
| Title, search and filter, progress bar | Unchanged |
| Backup and restore sheet, with everything in it (export, restore and its preview, undo, "show mission names", "Already playing?") | Unchanged |
| Pinned goals strip | Shown only when there is a pin |
| Empty strip's hint about pinning | Dropped: the pin sits on every step row |
| **Next** | |
| "New here?" and catch-up | Top of the Guide, first visit only |
| Automatic last-chance card | Guide, above "Do this now" |
| Handbill and "Mark done" | "Do this now", now with the step's pin and decision picker |
| "Where to find it" on the handbill | Same place, plus the full "How to do it" |
| "After that" (five more recommendations) | Replaced by "Then", the chapter in order; the handbill always holds the top recommendation, so ticking it brings up the next |
| Reason stamps on "After that" rows | The same facts are on each row (High value stamp, missable line, reminders) |
| Chapter facts | "About this chapter" |
| "The story is done" | In place of "Do this now" |
| **Chapters** | |
| Chapter chips and the gate chip | "Other chapters" |
| "N more parts stay locked" | "Other chapters" |
| Gate card and its confirmation, and its line "Parts open in order…" | The gate's page; and under the heading of a reached chapter that is still gated |
| "Loading the guide…" and the load-error notice | Same, under the chapter heading |
| A jump into a row opens its "How to do it" or "Details" | Same |
| Title, camp, introduction, counts | Chapter heading and "About this chapter" |
| "You have not reached this part yet" | Same, on a chapter opened ahead |
| "Lock this part again" | "Other chapters" |
| Recommended order | "Then", plus Look ahead for what is not reached |
| Step row: tick, stamps, sealed slip, missable line, reminders | The step row |
| "How to do it" and everything in it | The step row and the handbill |
| Choice advice and logging | Inside "How to do it", unchanged |
| "Stop and do this" errands | In "Then", where the guide puts them |
| With the gang, Camp requests | Folds on the chapter's page |
| **Route** | |
| Chapters as collapsible sections | One chapter per page, switched in "Other chapters" |
| "Done", "You are here", "In progress" stamps | On the chips in "Other chapters" ("In progress" becomes "Under way") |
| "Show N finished steps" | Same, in "Then" |
| Step row: wait, missable note, value note, collection note, decision picker, pin | The step row |
| "Where to find it" fold | Inside "How to do it" |
| "N more steps unlock as you go" | Same line, with Look ahead |
| "Next chapter" box | The gate chip in "Other chapters" |
| "Filtered: …" banner, and "Nothing here matches your filters." | Above "Then", and in place of an emptied list |
| A row jumped to stays listed despite filters | Same |
| Target of search results and pinned goals | The step's row in the Guide |
| Chapter I's steps | Chapter I's page |
| **Audit** | |
| A card per reached chapter | Each chapter's page carries its own |
| Introductory line | With the card |
| **100%, Hunting, Challenges** | Unchanged, reached from the Checklists index, each with a link back |
| **Map** | Unchanged; "Open in the guide" lands on the step's row |
| **Footer credit** | Unchanged |
