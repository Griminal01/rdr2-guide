/**
 * "Your ride": the stops of the current stretch of free time, in route order
 * (which is already ordered for riding), from camp to the next story mission,
 * with the straight-line distance of each leg.
 *
 * Built only from the spoiler-safe view and the map's own pins, so it never
 * shows more than the map could: a stop without a pin (its guide is still
 * behind a gate) is listed without a distance.
 */
import type { SpoilerSafeView, VisibleNode } from '../engine/graph';
import type { MapPin } from './mapPins';
import { PLACES, type Place } from './places';

export interface RideStop {
  readonly node: VisibleNode;
  readonly pin: MapPin | null;
  /** Kilometres from the previous point with a position (camp for the first); null without a pin. */
  readonly legKm: number | null;
}

export interface RidePlan {
  readonly camp: Place | null;
  readonly stops: readonly RideStop[];
  /** Sum of the legs, in kilometres, rounded to a tenth. */
  readonly totalKm: number;
  /** Side steps still open from earlier stretches, which this ride leaves out. */
  readonly earlier: number;
}

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The current chapter's camp, as a gazetteer place. */
export function currentCamp(view: SpoilerSafeView): Place | null {
  const chapter = view.chapters.find((c) => c.isCurrent);
  if (!chapter) return null;
  return PLACES.find((p) => key(p.name) === key(chapter.camp)) ?? null;
}

const km = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) / 1000;
const tenth = (n: number) => Math.round(n * 10) / 10;

/** `pins` maps a route step's id to its map pin. Null when there is no current chapter. */
export function ridePlan(view: SpoilerSafeView, pins: ReadonlyMap<string, MapPin>): RidePlan | null {
  const current = view.current;
  if (!current) return null;
  const here = view.nodes.filter((n) => n.chapter === current);
  const lastMain = Math.max(-1, ...here.filter((n) => n.kind === 'main' && n.status === 'done').map((n) => n.position));
  const open = here.filter((n) => n.status === 'available' && !n.unavailable);
  const side = open.filter((n) => n.kind !== 'main');
  const stretch = side.filter((n) => n.position > lastMain);
  const next = open.find((n) => n.isNextMain);
  const nodes = [...stretch, ...(next ? [next] : [])].sort((a, b) => a.position - b.position);

  const camp = currentCamp(view);
  let at: { x: number; y: number } | null = camp;
  let total = 0;
  const stops = nodes.map((node): RideStop => {
    const pin = pins.get(node.id) ?? null;
    if (!pin) return { node, pin, legKm: null };
    const leg = at ? km(at, pin) : 0;
    total += leg;
    at = pin;
    return { node, pin, legKm: tenth(leg) };
  });
  return { camp, stops, totalKm: tenth(total), earlier: side.length - stretch.length };
}
