import { describe, expect, it } from 'vitest';
import { GRAPH } from '../data';
import { createView } from './graph';
import { catchUpTo, createEmptyState } from './state';

const orderOf = (id: string): number => GRAPH.chapters.find((c) => c.id === GRAPH.nodes.get(id)?.chapter)?.order ?? Infinity;
const stepsBefore = (part: number) => GRAPH.chapters.filter((c) => c.order < part).flatMap((c) => GRAPH.byChapter.get(c.id) ?? []);

describe('catchUpTo', () => {
  it.each(GRAPH.chapters.slice(1).map((c) => [c.order, c.id] as const))(
    'puts a new player at the start of part %i with story missions only',
    (part, chapter) => {
      const state = catchUpTo(GRAPH, createEmptyState(0), part, false, 5);
      const view = createView(GRAPH, state);
      expect(view.current).toBe(chapter);
      expect(view.chapters.find((c) => c.isCurrent)?.order).toBe(part);
      const ticked = Object.keys(state.completed);
      expect(ticked.every((id) => GRAPH.nodes.get(id)?.kind === 'main')).toBe(true);
      expect(ticked.every((id) => orderOf(id) < part)).toBe(true);
    },
  );

  it('ticks every step of the earlier parts when side steps are included, and nothing after', () => {
    const state = catchUpTo(GRAPH, createEmptyState(0), 4, true, 5);
    expect(Object.keys(state.completed).sort()).toEqual([...stepsBefore(4)].sort());
  });

  it('never unticks, keeps earlier timestamps and leaves an already-caught-up state alone', () => {
    const first = GRAPH.order[0] as string;
    const start = { ...createEmptyState(0), completed: { [first]: 1 } };
    const state = catchUpTo(GRAPH, start, 3, true, 5);
    expect(state.completed[first]).toBe(1);
    expect(catchUpTo(GRAPH, state, 3, true, 9)).toBe(state);
    expect(start.completed).toEqual({ [first]: 1 });
  });

  it('refuses a part that does not exist', () => {
    for (const part of [0, 1, 1.5, GRAPH.chapters.length + 1]) {
      expect(() => catchUpTo(GRAPH, createEmptyState(0), part, false, 5)).toThrow(RangeError);
    }
  });
});
