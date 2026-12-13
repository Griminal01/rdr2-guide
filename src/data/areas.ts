/**
 * Point-in-area tests on the generated map geometry. Areas are drawn even-odd,
 * so a point is inside when it falls inside an odd number of an area's rings.
 */
import { STATES, type Area, type Ring } from './mapGeometry';
import type { Region } from './places';

/** Even-odd ray cast against one flat [x0, y0, x1, y1, …] ring. */
function inRing(x: number, y: number, ring: Ring): boolean {
  let hit = false;
  const n = ring.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = ring[2 * i] as number;
    const yi = ring[2 * i + 1] as number;
    const xj = ring[2 * j] as number;
    const yj = ring[2 * j + 1] as number;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export function insideArea(x: number, y: number, area: Area): boolean {
  let hits = 0;
  for (const ring of area.rings) if (inRing(x, y, ring)) hits++;
  return hits % 2 === 1;
}

/** The state a point lies in, by the game's own borders; null out at sea. */
export function regionAt(x: number, y: number): Region | null {
  return STATES.find((s) => insideArea(x, y, s))?.region ?? null;
}
