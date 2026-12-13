import { describe, expect, it } from 'vitest';
import { isChapterOpen } from './chapters';
import { SECTIONS } from './completion';
import { NEARBY_LIMIT, NEARBY_RADIUS, nearbyEntries } from './nearby';
import type { Spot } from './places';

const VALENTINE: Spot = { place: 'valentine' };
const ids = (checks: Record<string, number> = {}) => nearbyEntries(VALENTINE, {}, checks).map((e) => e.item.id);

describe('nearbyEntries', () => {
  it('lists nothing from a chapter that is not open', () => {
    for (const e of nearbyEntries(VALENTINE, {}, {})) {
      expect(isChapterOpen({}, e.section.unlock) && isChapterOpen({}, e.item.unlock)).toBe(true);
    }
  });

  it('lists nothing ticked, nothing without a place and nothing from Challenges', () => {
    const all = nearbyEntries(VALENTINE, {}, {});
    const ticked = Object.fromEntries(all.map((e) => [e.item.id, 1]));
    expect(nearbyEntries(VALENTINE, {}, ticked).filter((e) => e.item.id in ticked)).toEqual([]);
    for (const e of all) {
      expect(e.item.spot).toBeDefined();
      expect(e.section.id).not.toBe('challenges');
    }
    // Even with everything open, challenges never appear.
    const open = Object.fromEntries(['c3', 'c4', 'c5', 'c6', 'e1', 'e2'].map((c) => [c, 1]));
    const wide = nearbyEntries({ place: 'valentine' }, open, {});
    expect(wide.some((e) => e.section.id === 'challenges')).toBe(false);
    expect(SECTIONS.some((s) => s.id === 'challenges')).toBe(true);
  });

  it('keeps to the radius and the limit, nearest first', () => {
    const found = nearbyEntries(VALENTINE, {}, {});
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(NEARBY_LIMIT);
    expect(found.every((e) => e.distance <= NEARBY_RADIUS)).toBe(true);
    expect(found.map((e) => e.distance)).toEqual([...found.map((e) => e.distance)].sort((a, b) => a - b));
  });

  it('finds a town’s own pickups and not the next town’s', () => {
    const near = new Set(ids());
    const other = nearbyEntries({ place: 'strawberry' }, {}, {});
    expect(other.length).toBeGreaterThan(0);
    for (const e of other) expect(near.has(e.item.id)).toBe(false);
  });

  it('moves on to the next nearest once one is ticked', () => {
    const before = nearbyEntries(VALENTINE, {}, {});
    const again = ids({ [before[0]!.item.id]: 1 });
    expect(again).not.toContain(before[0]!.item.id);
    expect(again.slice(0, before.length - 1)).toEqual(before.slice(1).map((e) => e.item.id));
  });
});
