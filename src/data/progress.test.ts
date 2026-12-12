import { describe, expect, it } from 'vitest';
import { GRAPH } from '.';
import { createView } from '../engine/graph';
import { createEmptyState } from '../engine/state';
import { SECTIONS } from './completion';
import { formatPercent, overallProgress } from './progress';

describe('overall progress', () => {
  it('starts at zero and has four equal parts', () => {
    const state = createEmptyState(1);
    const p = overallProgress(createView(GRAPH, state), state);
    expect(p.ratio).toBe(0);
    expect(p.parts.map((x) => x.label)).toEqual(['Guide', '100%', 'Hunting', 'Challenges']);
    expect(p.parts.every((x) => x.total > 0)).toBe(true);
  });

  it('moves with a tick in each part, a quarter weight each', () => {
    const challenge = SECTIONS.find((s) => s.id === 'challenges')?.groups[0]?.items[0]?.id as string;
    const state = { ...createEmptyState(1), checks: { [challenge]: 1 } };
    const p = overallProgress(createView(GRAPH, state), state);
    const part = p.parts.find((x) => x.id === 'challenges');
    expect(part?.done).toBe(1);
    expect(p.ratio).toBeCloseTo(1 / (part?.total ?? 1) / 4);
  });

  it('reaches exactly 100% only when everything is done', () => {
    const state = {
      ...createEmptyState(1),
      completed: Object.fromEntries(GRAPH.order.map((id) => [id, 1])),
    };
    const p = overallProgress(createView(GRAPH, state), state);
    expect(p.parts[0]?.done).toBe(GRAPH.order.length);
    expect(formatPercent(p.ratio)).not.toBe('100%');
    expect(formatPercent(1)).toBe('100%');
    expect(formatPercent(0.4567)).toBe('45.6%');
  });
});
