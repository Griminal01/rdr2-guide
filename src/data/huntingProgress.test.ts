import { describe, expect, it } from 'vitest';
import { createEmptyState } from '../engine/state';
import type { CompanionState } from '../engine/types';
import { GUIDE_CHAPTERS, isChapterOpen } from './chapters';
import { SATCHELS, TRINKETS } from './hunting';
import {
  doNotSell,
  openSatchels,
  openTrinkets,
  peltCounterKey,
  peltsByAnimal,
  peltsStillNeeded,
  satchelCheckId,
  trinketCheckId,
} from './huntingProgress';

const ALL_OPEN = Object.fromEntries(GUIDE_CHAPTERS.map((id) => [id, 1]));
const fresh = (over: Partial<CompanionState> = {}): CompanionState => ({ ...createEmptyState(1), ...over });

const totalNeeded = (state: CompanionState) => peltsStillNeeded(state).reduce((s, r) => s + r.remaining, 0);

describe('pelts still needed', () => {
  it('adds up every uncrafted satchel the player can see', () => {
    const state = fresh({ unlocked: ALL_OPEN });
    const expected = SATCHELS.reduce((s, sat) => s + sat.needs.reduce((t, n) => t + n.count, 0), 0);
    expect(totalNeeded(state)).toBe(expected);
  });

  it('only counts satchels from open chapters', () => {
    const state = fresh();
    for (const s of openSatchels(state)) expect(isChapterOpen({}, s.unlock)).toBe(true);
    const visible = openSatchels(state).reduce((s, sat) => s + sat.needs.reduce((t, n) => t + n.count, 0), 0);
    expect(totalNeeded(state)).toBe(visible);
  });

  it('subtracts pelts set aside, capped at what each satchel needs', () => {
    const satchel = SATCHELS.find((s) => s.needs.length > 0);
    if (!satchel) return;
    const need = satchel.needs[0] as (typeof satchel.needs)[number];
    const base = fresh({ unlocked: ALL_OPEN });
    const before = totalNeeded(base);
    const one = fresh({ unlocked: ALL_OPEN, counters: { [peltCounterKey(satchel.id, need.animal)]: 1 } });
    expect(totalNeeded(one)).toBe(before - 1);
    const lots = fresh({ unlocked: ALL_OPEN, counters: { [peltCounterKey(satchel.id, need.animal)]: 999 } });
    expect(totalNeeded(lots)).toBe(before - need.count);
  });

  it('drops a crafted satchel entirely', () => {
    const satchel = SATCHELS.find((s) => s.needs.length > 0);
    if (!satchel) return;
    const own = satchel.needs.reduce((t, n) => t + n.count, 0);
    const base = fresh({ unlocked: ALL_OPEN });
    const crafted = fresh({ unlocked: ALL_OPEN, checks: { [satchelCheckId(satchel.id)]: 1 } });
    expect(totalNeeded(crafted)).toBe(totalNeeded(base) - own);
  });

  it('maps remaining pelts to animals for the map', () => {
    const state = fresh({ unlocked: ALL_OPEN });
    const byAnimal = peltsByAnimal(state);
    expect([...byAnimal.values()].reduce((a, b) => a + b, 0)).toBe(totalNeeded(state));
  });
});

describe('do not sell', () => {
  it('lists jewellery and valuables that uncrafted recipes still need', () => {
    const state = fresh({ unlocked: ALL_OPEN });
    const alerts = doNotSell(state);
    const expected = new Set(
      TRINKETS.flatMap((t) => t.ingredients.filter((i) => i.kind === 'jewellery' || i.kind === 'valuable').map((i) => i.item)),
    );
    expect(new Set(alerts.map((a) => a.item))).toEqual(expected);
  });

  it('stops alerting for an item once every recipe that needs it is crafted', () => {
    const state = fresh({ unlocked: ALL_OPEN });
    const [first] = doNotSell(state);
    if (!first) return;
    const users = TRINKETS.filter((t) => t.ingredients.some((i) => i.item === first.item));
    const checks = Object.fromEntries(users.map((t) => [trinketCheckId(t.id), 1]));
    expect(doNotSell(fresh({ unlocked: ALL_OPEN, checks })).map((a) => a.item)).not.toContain(first.item);
  });

  it('keeps recipes from gated chapters out of the alerts', () => {
    const state = fresh();
    const items = new Set(
      openTrinkets(state).flatMap((t) => t.ingredients.filter((i) => i.kind !== 'other' && i.kind !== 'legendary').map((i) => i.item)),
    );
    for (const a of doNotSell(state)) expect(items.has(a.item)).toBe(true);
  });
});
