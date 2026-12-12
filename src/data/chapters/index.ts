/**
 * Chapter guides behind spoiler gates.
 *
 * Every guide is a separate chunk, imported only by `loadGuide`, and
 * `loadGuide` refuses a guide whose gate is closed: a gated chapter's text is
 * never parsed, let alone rendered, before the player opens it. Chapter II is
 * open by default; the rest open strictly in order, each only after the one
 * before it, and only when the player confirms.
 */
import { GRAPH } from '..';
import type { NodeKind } from '../../engine/types';
import type { StoryChapter } from '../model';
import {
  GUIDE_CHAPTERS,
  type ChapterGuide,
  type GuideChapterId,
  type GuideChoice,
  type Interlude,
  type StepGuide,
} from './types';

export { GUIDE_CHAPTERS, type GuideChapterId };

/** Guides open without a gate. */
export const DEFAULT_OPEN: readonly GuideChapterId[] = ['c2'];

const LOADERS: Readonly<Record<GuideChapterId, () => Promise<{ default: ChapterGuide }>>> = {
  c2: () => import('./ch2'),
  c3: () => import('./ch3'),
  c4: () => import('./ch4'),
  c5: () => import('./ch5'),
  c6: () => import('./ch6'),
  e1: () => import('./ep1'),
  e2: () => import('./ep2'),
};

type Unlocked = Readonly<Record<string, number>>;

/** Open guides, in order. A gate counts only if every gate before it is open too. */
export function openGuides(unlocked: Unlocked): GuideChapterId[] {
  const open: GuideChapterId[] = [];
  for (const id of GUIDE_CHAPTERS) {
    if (!DEFAULT_OPEN.includes(id) && !Object.hasOwn(unlocked, id)) break;
    open.push(id);
  }
  return open;
}

export const isGuideOpen = (unlocked: Unlocked, id: GuideChapterId): boolean => openGuides(unlocked).includes(id);

/** The one gate the player may open next, or null when every guide is open. */
export function nextGate(unlocked: Unlocked): GuideChapterId | null {
  return GUIDE_CHAPTERS.find((id) => !isGuideOpen(unlocked, id)) ?? null;
}

/** The most recently opened gate, which is the only one that may be closed again. */
export function lastOpenedGate(unlocked: Unlocked): GuideChapterId | null {
  const gated = openGuides(unlocked).filter((id) => !DEFAULT_OPEN.includes(id));
  return gated.at(-1) ?? null;
}

/** Whether reference items for a story chapter may be shown (Chapter I always). */
export function isChapterOpen(unlocked: Unlocked, chapter: StoryChapter): boolean {
  return chapter === 'c1' || isGuideOpen(unlocked, chapter);
}

/**
 * What a gate is called. A part the player has neither opened nor reached is
 * not named at all: its chapter title is as locked as everything else in it,
 * so the page only ever says "Next part".
 */
export function gateLabel(id: GuideChapterId, known: boolean): string {
  if (!known) return 'Next part';
  return GRAPH.chapters.find((c) => c.id === id)?.title ?? 'This part';
}

export class GateClosedError extends Error {
  constructor(id: GuideChapterId) {
    super(`The ${id} guide is still behind its spoiler gate`);
    this.name = 'GateClosedError';
  }
}

export interface ResolvedStep extends StepGuide {
  readonly title: string;
  readonly kind: NodeKind;
  /** Story mission number, for story missions. */
  readonly number: number | null;
}

export type ResolvedEntry = ResolvedStep | Interlude;

export interface ResolvedChoice {
  readonly choice: GuideChoice;
  readonly node: string;
  /** Recorded through the engine's own decision (it also drives route reminders). */
  readonly engine: boolean;
}

export interface ResolvedGuide extends Omit<ChapterGuide, 'order'> {
  readonly title: string;
  readonly camp: string;
  readonly order: readonly ResolvedEntry[];
  /** Choices made in this chapter, by id. */
  readonly choices: ReadonlyMap<string, ResolvedChoice>;
}

/** Joins a guide with the route: titles and kinds come from the route, never from the guide. */
export function resolveGuide(guide: ChapterGuide): ResolvedGuide {
  const chapter = GRAPH.chapters.find((c) => c.id === guide.chapter);
  const choices = new Map<string, ResolvedChoice>();
  const order = guide.order.map((entry): ResolvedEntry => {
    if (entry.type === 'interlude') return entry;
    const node = GRAPH.nodes.get(entry.node);
    if (!node) throw new RangeError(`Guide step "${entry.node}" is not on the route`);
    for (const choice of entry.choices ?? []) {
      choices.set(choice.id, { choice, node: entry.node, engine: GRAPH.decisions.has(choice.id) });
    }
    return { ...entry, title: node.title, kind: node.kind, number: GRAPH.mainNumber.get(entry.node) ?? null };
  });
  return {
    chapter: guide.chapter,
    intro: guide.intro,
    companions: guide.companions,
    campRequests: guide.campRequests,
    title: gateLabel(guide.chapter, true),
    camp: chapter?.camp ?? '',
    order,
    choices,
  };
}

/** Loads a guide's chunk, refusing while its gate is closed. */
export async function loadGuide(id: GuideChapterId, unlocked: Unlocked): Promise<ResolvedGuide> {
  if (!isGuideOpen(unlocked, id)) throw new GateClosedError(id);
  const mod = await LOADERS[id]();
  return resolveGuide(mod.default);
}
