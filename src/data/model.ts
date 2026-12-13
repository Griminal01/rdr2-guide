/**
 * Types shared by the reference data modules (hunting, completion, map pins).
 * Data only: no logic, no React. British English in every string we write;
 * in-game item and place names keep the game's spelling.
 *
 * `unlock` is always the earliest chapter in which a normal playthrough can do
 * the thing. The UI shows an entry only once that chapter's guide is unlocked
 * (Chapter I and II are open by default), so it doubles as a spoiler gate.
 */
import type { ChapterId } from '../engine/types';
import type { Spot } from './places';

export type { Spot };

/** Chapter ids in story order, for `unlock` fields. */
export const STORY_CHAPTERS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'e1', 'e2'] as const satisfies readonly ChapterId[];
export type StoryChapter = (typeof STORY_CHAPTERS)[number];

// ---------------------------------------------------------------------------
// Completion checklists (src/data/completion.ts)
// ---------------------------------------------------------------------------

export interface ChecklistItem {
  /** Globally unique and permanent: `<section id>.<slug>`, kebab-case. Saved ticks point at it. */
  readonly id: string;
  readonly name: string;
  /** What to do and where, in one or two sentences. For a challenge: the requirement. */
  readonly detail: string;
  readonly spot?: Spot;
  readonly unlock: StoryChapter;
  /** Short practical tips (bait, weapon, time of day, route). */
  readonly tips?: readonly string[];
  /** How it can be lost for good, if it can. Spoiler-safe at `unlock`. */
  readonly missable?: string;
  /** Overlaps with other checklist items or activities, e.g. "Counts towards Master Hunter 4". */
  readonly synergy?: readonly string[];
  readonly reward?: string;
}

export interface ChecklistGroup {
  /** Unique within its section, kebab-case. */
  readonly id: string;
  readonly title: string;
  readonly note?: string;
  readonly items: readonly ChecklistItem[];
}

export type For100 = 'required' | 'partly' | 'not-required';

export interface ChecklistSection {
  /** Permanent, kebab-case. */
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Whether Rockstar's 100% completion counts this list, and how. */
  readonly for100: For100;
  readonly for100Note: string;
  /** The whole section stays hidden until this chapter is unlocked. */
  readonly unlock: StoryChapter;
  /** The route step that starts this collection, if one does: it links here. */
  readonly startedBy?: string;
  readonly groups: readonly ChecklistGroup[];
}

/** One line of the official 100% breakdown, and where this app tracks it. */
export interface Official100Entry {
  readonly id: string;
  readonly title: string;
  readonly requirement: string;
  /** Where in the app it is tracked: a checklist section id, or 'route' for the walkthrough. */
  readonly trackedIn: string | null;
  readonly unlock: StoryChapter;
}

// ---------------------------------------------------------------------------
// Hunting (src/data/hunting.ts)
// ---------------------------------------------------------------------------

export type AnimalSize = 'small' | 'moderate' | 'large';

export interface Animal {
  /** Permanent, kebab-case, e.g. `raccoon`. */
  readonly id: string;
  readonly name: string;
  readonly size: AnimalSize;
  /** Where to find good specimens, in a sentence. */
  readonly where: string;
  /** One to three map spots that reliably have this animal. */
  readonly spots: readonly Spot[];
  readonly unlock: StoryChapter;
  readonly tips?: readonly string[];
}

export interface PeltNeed {
  readonly animal: string;
  /** The exact in-game item, e.g. "Perfect Raccoon Pelt". */
  readonly item: string;
  readonly count: number;
}

export interface Satchel {
  /** Permanent, kebab-case, e.g. `kit-satchel`. */
  readonly id: string;
  readonly name: string;
  /** What it does, e.g. "Carries more provisions". */
  readonly effect: string;
  readonly needs: readonly PeltNeed[];
  /** Other satchels that must be crafted first (Legend of the East). */
  readonly needsSatchels?: readonly string[];
  readonly unlock: StoryChapter;
  readonly note?: string;
}

export type IngredientKind = 'legendary' | 'jewellery' | 'valuable' | 'other';

export interface Ingredient {
  /** The exact in-game item, e.g. "Gold Jointed Bracelet". */
  readonly item: string;
  readonly count: number;
  readonly kind: IngredientKind;
  /** For a legendary part: the legendary animal's checklist item id. */
  readonly legendary?: string;
  /** Where to get it, briefly. */
  readonly where?: string;
}

export interface TrinketRecipe {
  /** Permanent, kebab-case. */
  readonly id: string;
  readonly name: string;
  readonly kind: 'talisman' | 'trinket';
  readonly effect: string;
  /** Crafting price in dollars. */
  readonly price: number;
  readonly ingredients: readonly Ingredient[];
  readonly unlock: StoryChapter;
  readonly note?: string;
}

export interface WeaponChoice {
  readonly weapon: string;
  readonly ammo: string;
  readonly note?: string;
}

export interface CleanKillRow {
  readonly size: AnimalSize | 'legendary';
  readonly label: string;
  readonly examples: readonly string[];
  readonly best: readonly WeaponChoice[];
  readonly avoid: readonly string[];
  readonly tips: readonly string[];
}

export interface Service {
  /** Permanent, kebab-case. */
  readonly id: string;
  readonly kind: 'trapper' | 'fence' | 'butcher' | 'naturalist';
  readonly name: string;
  readonly spot: Spot;
  readonly unlock: StoryChapter;
  readonly note?: string;
}
