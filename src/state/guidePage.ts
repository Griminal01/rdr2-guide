/**
 * The page model of the Guide screen: one chapter's walkthrough as an ordered
 * list of entries, built from the spoiler-safe view and, when the chapter's
 * guide is open, the guide's order. Pure: no React, no DOM, no engine graph.
 *
 * A step outside the view is carried as an entry with no node (only its id,
 * which is never rendered), so the page can show its kind and number and
 * nothing else until the player taps.
 */
import type { ResolvedGuide, ResolvedStep } from '../data/chapters';
import type { Interlude } from '../data/chapters/types';
import type { StoryChapter } from '../data/model';
import { guideExtraId } from '../data/pinLayers';
import type { SpoilerSafeView, VisibleNode } from '../engine/graph';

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

const nodeKey = (id: string): string => `node:${id}`;

/** One chapter's walkthrough, in the guide's order (route order with no guide). */
export function pageEntries(input: {
  readonly chapter: StoryChapter;
  readonly view: SpoilerSafeView;
  readonly guide: ResolvedGuide | undefined;
  readonly checks: Readonly<Record<string, unknown>>;
  /** The step on the handbill: left out, so it is never listed twice. */
  readonly onHandbill: string | null;
}): PageEntry[] {
  const { chapter, view, guide, checks, onHandbill } = input;

  if (!guide) {
    return view.nodes
      .filter((n) => n.chapter === chapter && n.id !== onHandbill)
      .map((node): StepEntry => ({
        type: 'step',
        key: nodeKey(node.id),
        id: node.id,
        node,
        guide: undefined,
        done: node.status === 'done',
        ahead: false,
      }));
  }

  const entries: PageEntry[] = [];
  // Whether the step entry last seen in the order is in the view; true before any step.
  let previousInView = true;
  for (const item of guide.order) {
    if (item.type === 'interlude') {
      const key = guideExtraId(guide.chapter, 'interlude', item.id);
      const done = Object.hasOwn(checks, key);
      entries.push({ type: 'errand', key, errand: item, done, ahead: !(done || previousInView) });
      continue;
    }
    const node = view.byId.get(item.node);
    previousInView = node !== undefined;
    if (item.node === onHandbill) continue;
    entries.push({
      type: 'step',
      key: nodeKey(item.node),
      id: item.node,
      node,
      guide: item,
      done: node?.status === 'done',
      ahead: node === undefined,
    });
  }
  return entries;
}

/**
 * Keys of the finished entries (steps and ticked errands, not `ahead`) before
 * the first unfinished step, or of every finished entry when no step is left
 * unfinished. An unticked errand before that step is not folded: it stays
 * listed in place. Empty unless three or more entries would be folded.
 */
export function leadingDone(entries: readonly PageEntry[]): ReadonlySet<string> {
  const shown = entries.filter((e) => !e.ahead);
  const end = shown.findIndex((e) => e.type === 'step' && !e.done);
  const run = (end === -1 ? shown : shown.slice(0, end)).filter((e) => e.done);
  return run.length >= 3 ? new Set(run.map((e) => e.key)) : new Set();
}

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
): Whereabouts {
  if (page.onHandbill !== null && key === nodeKey(page.onHandbill)) return 'handbill';
  const entry = page.entries.find((e) => e.key === key);
  if (entry) {
    if (entry.ahead) return 'ahead';
    return page.folded.has(key) ? 'folded' : 'list';
  }
  const guide = page.guide;
  if (guide) {
    if (guide.companions.some((c) => guideExtraId(guide.chapter, 'companion', c.id) === key)) return 'gang';
    if (guide.campRequests.some((r) => guideExtraId(guide.chapter, 'request', r.id) === key)) return 'requests';
  }
  return null;
}

/** The chapter the Guide opens on: the one the player is in, or the last one reached once the story is done. */
export function homeChapter(view: SpoilerSafeView): StoryChapter {
  return (view.current ?? view.chapters.at(-1)?.id ?? 'c1') as StoryChapter;
}

/**
 * Steps still open in chapters other than the current one (a step a recorded
 * choice rules out is not open): how many, in how many chapters, and the
 * first such chapter.
 */
export function openElsewhere(view: SpoilerSafeView): {
  readonly count: number;
  readonly chapter: string | null;
  readonly chapters: number;
} {
  const home = homeChapter(view);
  let count = 0;
  let chapters = 0;
  let chapter: string | null = null;
  for (const ch of view.chapters) {
    if (ch.id === home) continue;
    const open = view.nodes.filter((n) => n.chapter === ch.id && n.status === 'available' && !n.unavailable).length;
    if (open > 0) {
      count += open;
      chapters += 1;
      chapter ??= ch.id;
    }
  }
  return { count, chapter, chapters };
}
