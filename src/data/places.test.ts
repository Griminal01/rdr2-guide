import { describe, expect, it } from 'vitest';
import { PLACES, REGIONS, spotXY, WORLD } from './places';
import { KEBAB } from '../test/spoilerText';

describe('gazetteer', () => {
  it('has unique kebab-case ids', () => {
    const ids = PLACES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(KEBAB);
  });

  it('keeps every place inside the world and in a known region', () => {
    for (const p of PLACES) {
      expect(REGIONS, p.id).toContain(p.region);
      expect(p.x, p.id).toBeGreaterThanOrEqual(WORLD.minX);
      expect(p.x, p.id).toBeLessThanOrEqual(WORLD.maxX);
      expect(p.y, p.id).toBeGreaterThanOrEqual(WORLD.minY);
      expect(p.y, p.id).toBeLessThanOrEqual(WORLD.maxY);
    }
  });

  it('resolves spots with nudges and rejects unknown places', () => {
    expect(spotXY({ place: 'valentine', nudge: [100, -50] })).toEqual({ x: -181, y: 743 });
    expect(() => spotXY({ place: 'atlantis' })).toThrow(RangeError);
  });
});
