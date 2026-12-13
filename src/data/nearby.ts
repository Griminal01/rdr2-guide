import { isChapterOpen } from './chapters';
import { SECTIONS } from './completion';
import type { ChecklistItem, ChecklistSection } from './model';
import { spotXY, type Spot } from './places';

/** World units: a town's own pickups, not the next town's. */
export const NEARBY_RADIUS = 400;
export const NEARBY_LIMIT = 5;

export interface NearbyEntry {
  readonly item: ChecklistItem;
  readonly section: ChecklistSection;
  readonly distance: number;
}

/**
 * Unfinished checklist entries close to `origin`, nearest first. Only entries
 * the Checklists tab would show: their section and the entry itself must be
 * open. Challenges are tracked by rank, not by place, and the memorial list is
 * gated, so neither is read.
 */
export function nearbyEntries(
  origin: Spot,
  unlocked: Readonly<Record<string, number>>,
  checks: Readonly<Record<string, unknown>>,
): NearbyEntry[] {
  const here = spotXY(origin);
  const found: NearbyEntry[] = [];
  for (const section of SECTIONS) {
    if (section.id === 'challenges' || !isChapterOpen(unlocked, section.unlock)) continue;
    for (const group of section.groups) {
      for (const item of group.items) {
        if (!item.spot || !isChapterOpen(unlocked, item.unlock) || Object.hasOwn(checks, item.id)) continue;
        const there = spotXY(item.spot);
        const distance = Math.hypot(here.x - there.x, here.y - there.y);
        if (distance <= NEARBY_RADIUS) found.push({ item, section, distance });
      }
    }
  }
  found.sort((a, b) => a.distance - b.distance || (a.item.id < b.item.id ? -1 : 1));
  return found.slice(0, NEARBY_LIMIT);
}
