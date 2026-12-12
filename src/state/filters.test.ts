import { describe, expect, it } from 'vitest';
import { GRAPH } from '../data';
import { createView } from '../engine/graph';
import { createEmptyState } from '../engine/state';
import { activeFilterCount, keepItem, keepNode, NO_FILTERS } from './filters';

const cut = GRAPH.position.get('c2.the-spines-of-america') as number;
const state = { ...createEmptyState(1), completed: Object.fromEntries(GRAPH.order.slice(0, cut + 1).map((id) => [id, 1])) };
const view = createView(GRAPH, state);

describe('filters', () => {
  it('keeps everything when nothing is switched on', () => {
    expect(activeFilterCount(NO_FILTERS)).toBe(0);
    expect(view.nodes.every((n) => keepNode(NO_FILTERS, n))).toBe(true);
  });

  it('hides done steps, keeps missables only and narrows by kind', () => {
    const f = { hideDone: true, missableOnly: false, kinds: ['main' as const] };
    expect(activeFilterCount(f)).toBe(2);
    const kept = view.nodes.filter((n) => keepNode(f, n));
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.every((n) => n.kind === 'main' && n.status !== 'done')).toBe(true);
    const missable = view.nodes.filter((n) => keepNode({ ...NO_FILTERS, missableOnly: true }, n));
    expect(missable.every((n) => n.missable !== null)).toBe(true);
  });

  it('applies to checklist entries too', () => {
    expect(keepItem({ ...NO_FILTERS, hideDone: true }, {}, true)).toBe(false);
    expect(keepItem({ ...NO_FILTERS, missableOnly: true }, {}, false)).toBe(false);
    expect(keepItem({ ...NO_FILTERS, missableOnly: true }, { missable: 'Before the chapter ends' }, false)).toBe(true);
  });
});
