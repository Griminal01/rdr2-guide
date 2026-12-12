/**
 * Filters set in the search and filter sheet. They narrow what the Route,
 * 100% and Challenges screens list; they never widen anything, so the spoiler
 * rules are untouched. Session-only: a fresh visit starts unfiltered.
 */
import type { VisibleNode } from '../engine/graph';
import type { NodeKind } from '../engine/types';

export interface Filters {
  /** Hide ticked steps and checklist entries. */
  readonly hideDone: boolean;
  /** Only things that can be missed for good. */
  readonly missableOnly: boolean;
  /** Route step kinds to show; empty means every kind. */
  readonly kinds: readonly NodeKind[];
}

export const NO_FILTERS: Filters = Object.freeze({ hideDone: false, missableOnly: false, kinds: Object.freeze([]) });

/** How many filters are switched on (each kind counts once). */
export const activeFilterCount = (f: Filters): number => Number(f.hideDone) + Number(f.missableOnly) + f.kinds.length;

export function keepNode(f: Filters, node: VisibleNode): boolean {
  if (f.hideDone && node.status === 'done') return false;
  if (f.missableOnly && !node.missable) return false;
  return f.kinds.length === 0 || f.kinds.includes(node.kind);
}

/** For checklist entries: `missable` is the entry's own missable note, if any. */
export function keepItem(f: Filters, item: { readonly missable?: string }, done: boolean): boolean {
  if (f.hideDone && done) return false;
  return !f.missableOnly || Boolean(item.missable);
}
