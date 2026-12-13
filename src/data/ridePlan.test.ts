import { describe, expect, it } from 'vitest';
import { GRAPH } from '.';
import { createView } from '../engine/graph';
import { createEmptyState } from '../engine/state';
import type { CompanionState } from '../engine/types';
import { loadGuide } from './chapters';
import { guidePins, type MapPin } from './mapPins';
import { currentCamp, ridePlan } from './ridePlan';

function through(mainId: string, except: readonly string[] = []): CompanionState {
  const cut = GRAPH.position.get(mainId) as number;
  const ids = GRAPH.order.slice(0, cut + 1).filter((id) => !except.includes(id));
  return { ...createEmptyState(1), completed: Object.fromEntries(ids.map((id) => [id, 1])) };
}

async function nodePins(): Promise<Map<string, MapPin>> {
  const pins = guidePins(await loadGuide('c2', {}));
  return new Map(pins.filter((p) => p.target.kind === 'node').map((p) => [p.target.kind === 'node' ? p.target.id : '', p]));
}

describe('your ride', () => {
  it('runs from camp through this stretch’s stops, in route order, to the next story mission', async () => {
    const view = createView(GRAPH, through('c2.the-first-shall-be-last'));
    const plan = ridePlan(view, await nodePins());
    expect(currentCamp(view)?.name).toBe('Horseshoe Overlook');
    const ids = plan?.stops.map((s) => s.node.id) ?? [];
    expect(ids[0]).toBe('c2.a-test-of-faith');
    expect(ids.at(-1)).toBe(view.nextMain);
    const positions = plan?.stops.map((s) => s.node.position) ?? [];
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    for (const s of plan?.stops ?? []) expect(s.legKm, s.node.id).toBeGreaterThanOrEqual(0);
    const sum = (plan?.stops ?? []).reduce((n, s) => n + (s.legKm ?? 0), 0);
    expect(Math.abs(sum - (plan?.totalKm ?? 0))).toBeLessThan(0.3);
    expect(plan?.earlier).toBe(0);
  });

  it('leaves out, and counts, side steps still open from an earlier stretch', async () => {
    const view = createView(GRAPH, through('c2.the-first-shall-be-last', ['c2.smoking-and-other-hobbies']));
    const plan = ridePlan(view, await nodePins());
    expect(plan?.earlier).toBe(1);
    expect(plan?.stops.some((s) => s.node.id === 'c2.smoking-and-other-hobbies')).toBe(false);
  });

  it('lists stops without a distance when their guide gives no position', () => {
    const view = createView(GRAPH, through('c2.the-first-shall-be-last'));
    const plan = ridePlan(view, new Map());
    expect(plan?.stops.length).toBeGreaterThan(0);
    expect(plan?.stops.every((s) => s.legKm === null && s.pin === null)).toBe(true);
    expect(plan?.totalKm).toBe(0);
  });
});
