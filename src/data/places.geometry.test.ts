import { describe, expect, it } from 'vitest';
import { insideArea, regionAt } from './areas';
import { DISTRICTS, LAND, RAILWAYS, STATES, WATER, type Area } from './mapGeometry';
import { PLACES, REGIONS, WORLD } from './places';

const inWorld = (x: number, y: number) => x >= WORLD.minX && x <= WORLD.maxX && y >= WORLD.minY && y <= WORLD.maxY;

describe('map geometry', () => {
  it('has one area per state, and well-formed rings everywhere', () => {
    expect(STATES.map((s) => s.region).sort()).toEqual([...REGIONS].sort());
    const areas: Area[] = [LAND, ...STATES, ...DISTRICTS, ...WATER];
    for (const a of areas) {
      expect(a.rings.length, a.id).toBeGreaterThan(0);
      for (const r of a.rings) {
        expect(r.length % 2, a.id).toBe(0);
        expect(r.length, a.id).toBeGreaterThanOrEqual(6);
        for (let i = 0; i < r.length; i += 2) expect(inWorld(r[i] as number, r[i + 1] as number), a.id).toBe(true);
      }
    }
    for (const list of [STATES, DISTRICTS, WATER]) expect(new Set(list.map((a) => a.id)).size).toBe(list.length);
    for (const rail of RAILWAYS) expect(rail.points.length, rail.id).toBeGreaterThanOrEqual(4);
  });

  it('puts every place on the land and inside its own state', () => {
    const wrong = PLACES.filter((p) => !insideArea(p.x, p.y, LAND) || regionAt(p.x, p.y) !== p.region).map(
      (p) => `${p.id} (${p.region}) is in ${regionAt(p.x, p.y) ?? 'the sea'}`,
    );
    expect(wrong).toEqual([]);
  });
});
