/**
 * What the hunting screens and the map derive from saved progress: pelts
 * still needed across every uncrafted satchel, and the jewellery and
 * valuables that must not be sold because an uncrafted talisman or trinket
 * needs them. Pure functions over the state.
 */
import type { CompanionState } from '../engine/types';
import { isChapterOpen } from './chapters';
import { ANIMALS, KEEP_NOTES, SATCHELS, TRINKETS } from './hunting';
import type { AnimalSize, Satchel, TrinketRecipe } from './model';

export const satchelCheckId = (id: string): string => `hunting.satchel.${id}`;
export const trinketCheckId = (id: string): string => `hunting.trinket.${id}`;
/** Counter of pelts set aside for one satchel need. */
export const peltCounterKey = (satchel: string, animal: string): string => `pelt:${satchel}:${animal}`;

const ANIMAL_BY_ID = new Map(ANIMALS.map((a) => [a.id, a]));

const isCrafted = (state: CompanionState, id: string) => Object.hasOwn(state.checks, id);

/** Satchels the player can see (their chapter is open), crafted or not. */
export function openSatchels(state: CompanionState): Satchel[] {
  return SATCHELS.filter((s) => isChapterOpen(state.unlocked, s.unlock));
}

export function openTrinkets(state: CompanionState): TrinketRecipe[] {
  return TRINKETS.filter((t) => isChapterOpen(state.unlocked, t.unlock));
}

export interface PeltStillNeeded {
  readonly item: string;
  readonly animal: string;
  readonly animalName: string;
  readonly size: AnimalSize | null;
  readonly need: number;
  readonly have: number;
  readonly remaining: number;
  /** Satchels still waiting for it. */
  readonly satchels: readonly string[];
}

/** Every pelt still needed across uncrafted satchels, largest shortfall first. */
export function peltsStillNeeded(state: CompanionState): PeltStillNeeded[] {
  const rows = new Map<string, { item: string; animal: string; need: number; have: number; satchels: string[] }>();
  for (const satchel of openSatchels(state)) {
    if (isCrafted(state, satchelCheckId(satchel.id))) continue;
    for (const n of satchel.needs) {
      const have = Math.min(n.count, state.counters[peltCounterKey(satchel.id, n.animal)] ?? 0);
      const row = rows.get(n.item) ?? { item: n.item, animal: n.animal, need: 0, have: 0, satchels: [] };
      row.need += n.count;
      row.have += have;
      if (have < n.count) row.satchels.push(satchel.name);
      rows.set(n.item, row);
    }
  }
  return [...rows.values()]
    .map((r) => {
      const animal = ANIMAL_BY_ID.get(r.animal);
      return {
        ...r,
        animalName: animal?.name ?? r.animal,
        size: animal?.size ?? null,
        remaining: Math.max(0, r.need - r.have),
      };
    })
    .filter((r) => r.remaining > 0)
    .sort((a, b) => b.remaining - a.remaining || a.item.localeCompare(b.item));
}

/** Remaining pelts per animal id, for the map. */
export function peltsByAnimal(state: CompanionState): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of peltsStillNeeded(state)) out.set(r.animal, (out.get(r.animal) ?? 0) + r.remaining);
  return out;
}

export interface KeepAlert {
  readonly item: string;
  readonly count: number;
  readonly recipes: readonly string[];
  readonly note: string | null;
}

/** "Do not sell": jewellery and valuables that uncrafted talismans and trinkets still need. */
export function doNotSell(state: CompanionState): KeepAlert[] {
  const alerts = new Map<string, { item: string; count: number; recipes: string[] }>();
  for (const t of openTrinkets(state)) {
    if (isCrafted(state, trinketCheckId(t.id))) continue;
    for (const i of t.ingredients) {
      if (i.kind !== 'jewellery' && i.kind !== 'valuable') continue;
      const a = alerts.get(i.item) ?? { item: i.item, count: 0, recipes: [] };
      a.count += i.count;
      a.recipes.push(t.name);
      alerts.set(i.item, a);
    }
  }
  return [...alerts.values()]
    .map((a) => ({ ...a, note: KEEP_NOTES[a.item] ?? null }))
    .sort((a, b) => a.item.localeCompare(b.item));
}
