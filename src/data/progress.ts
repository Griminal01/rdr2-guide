/**
 * The header's progress bar: how far along the whole tracker is. Four equal
 * parts, one per tab that tracks something (the map only points at the
 * others): route steps, 100% checklists, hunting crafts and challenges.
 *
 * Totals count everything the app tracks, opened or not. They are numbers
 * only, like the locked-chapter count, so nothing from a part the player has
 * not reached is named. Memorial sites are left out: they load behind the
 * epilogue gate, and counting them earlier would mean loading them.
 */
import type { SpoilerSafeView } from '../engine/graph';
import type { CompanionState } from '../engine/types';
import { SECTIONS } from './completion';
import { SATCHELS, TRINKETS } from './hunting';
import { satchelCheckId, trinketCheckId } from './huntingProgress';

export interface ProgressPart {
  readonly id: 'guide' | 'complete' | 'hunt' | 'challenges';
  readonly label: string;
  readonly done: number;
  readonly total: number;
}

export interface Progress {
  readonly parts: readonly ProgressPart[];
  /** 0 to 1: the mean of the parts' ratios. */
  readonly ratio: number;
}

const ticked = (state: CompanionState, ids: readonly string[]): number =>
  ids.reduce((n, id) => n + (Object.hasOwn(state.checks, id) ? 1 : 0), 0);

const itemIds = (sectionIds: (id: string) => boolean): string[] =>
  SECTIONS.filter((s) => sectionIds(s.id)).flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.id)));

const CHECKLIST_IDS = itemIds((id) => id !== 'challenges');
const CHALLENGE_IDS = itemIds((id) => id === 'challenges');
const HUNT_IDS = [...SATCHELS.map((s) => satchelCheckId(s.id)), ...TRINKETS.map((t) => trinketCheckId(t.id))];

export function overallProgress(view: SpoilerSafeView, state: CompanionState): Progress {
  const parts: ProgressPart[] = [
    { id: 'guide', label: 'Guide', done: view.doneSteps, total: view.totalSteps },
    { id: 'complete', label: '100%', done: ticked(state, CHECKLIST_IDS), total: CHECKLIST_IDS.length },
    { id: 'hunt', label: 'Hunting', done: ticked(state, HUNT_IDS), total: HUNT_IDS.length },
    { id: 'challenges', label: 'Challenges', done: ticked(state, CHALLENGE_IDS), total: CHALLENGE_IDS.length },
  ];
  const ratios = parts.map((p) => (p.total === 0 ? 1 : Math.min(1, p.done / p.total)));
  return { parts, ratio: ratios.reduce((a, b) => a + b, 0) / ratios.length };
}

/** "37.5%": one decimal place below 100, so a single tick visibly moves it. */
export function formatPercent(ratio: number): string {
  if (ratio >= 1) return '100%';
  return `${(Math.floor(ratio * 1000) / 10).toFixed(1)}%`;
}
