import { describe, expect, it } from 'vitest';
import { LAKES, LAND, PLACES, REGION_SHAPES, REGIONS, RIVERS, WORLD, type Point } from './places';

/** Even-odd ray cast: is (x, y) inside the closed ring `ring`? */
const inside = (x: number, y: number, ring: readonly Point[]): boolean => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

/** Twice the signed area of a ring; zero means it encloses nothing. */
const area2 = (ring: readonly Point[]): number => {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    sum += xj * yi - xi * yj;
  }
  return sum;
};

const pointKey = ([x, y]: Point): string => `${x},${y}`;

describe('map geometry', () => {
  it('outlines the land as one ring of 60 to 200 points inside the world', () => {
    expect(LAND.points.length).toBeGreaterThanOrEqual(60);
    expect(LAND.points.length).toBeLessThanOrEqual(200);
    expect(area2(LAND.points)).not.toBe(0);
    for (const [x, y] of LAND.points) {
      expect(x).toBeGreaterThan(WORLD.minX);
      expect(x).toBeLessThan(WORLD.maxX);
      expect(y).toBeGreaterThan(WORLD.minY);
      expect(y).toBeLessThan(WORLD.maxY);
    }
  });

  it('has exactly one shape per region', () => {
    const regions = REGION_SHAPES.map((s) => s.region);
    expect([...regions].sort()).toEqual([...REGIONS].sort());
    expect(new Set(REGION_SHAPES.map((s) => s.id)).size).toBe(REGION_SHAPES.length);
  });

  it('gives every region, lake and river enough points', () => {
    for (const s of REGION_SHAPES) {
      expect(s.points.length, s.id).toBeGreaterThanOrEqual(3);
      expect(area2(s.points), s.id).not.toBe(0);
    }
    for (const s of LAKES) {
      expect(s.points.length, s.id).toBeGreaterThanOrEqual(3);
      expect(area2(s.points), s.id).not.toBe(0);
    }
    for (const r of RIVERS) {
      expect(r.points.length, r.id).toBeGreaterThanOrEqual(2);
      expect(r.width, r.id).toBeGreaterThanOrEqual(20);
      expect(r.width, r.id).toBeLessThanOrEqual(150);
    }
  });

  it('builds the regions from land points and borders they share', () => {
    const land = new Set(LAND.points.map(pointKey));
    const owners = new Map<string, number>();
    for (const s of REGION_SHAPES) {
      for (const pt of new Set(s.points.map(pointKey))) owners.set(pt, (owners.get(pt) ?? 0) + 1);
    }
    // Every coastal corner of LAND belongs to some region...
    for (const pt of land) expect(owners.has(pt), pt).toBe(true);
    // ...and every region corner off the coast is shared with a neighbour.
    for (const [pt, count] of owners) {
      if (!land.has(pt)) expect(count, pt).toBeGreaterThanOrEqual(2);
    }
  });

  it('puts every place inside the land and inside its own region', () => {
    const byRegion = new Map(REGION_SHAPES.map((s) => [s.region, s.points]));
    for (const p of PLACES) {
      expect(inside(p.x, p.y, LAND.points), `${p.id} on land`).toBe(true);
      const ring = byRegion.get(p.region);
      expect(ring, p.region).toBeDefined();
      expect(inside(p.x, p.y, ring ?? []), `${p.id} in ${p.region}`).toBe(true);
      for (const other of REGION_SHAPES) {
        if (other.region !== p.region) {
          expect(inside(p.x, p.y, other.points), `${p.id} not in ${other.region}`).toBe(false);
        }
      }
    }
  });

  it('keeps every lake on the land', () => {
    for (const lake of LAKES) {
      for (const [x, y] of lake.points) expect(inside(x, y, LAND.points), lake.id).toBe(true);
    }
  });

  it('keeps every river point within the world', () => {
    for (const r of RIVERS) {
      for (const [x, y] of r.points) {
        expect(x, r.id).toBeGreaterThanOrEqual(WORLD.minX);
        expect(x, r.id).toBeLessThanOrEqual(WORLD.maxX);
        expect(y, r.id).toBeGreaterThanOrEqual(WORLD.minY);
        expect(y, r.id).toBeLessThanOrEqual(WORLD.maxY);
      }
    }
  });
});
