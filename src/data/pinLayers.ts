/**
 * The map's layers and the ids of guide extras: small, with no geometry, so
 * screens that only need these names don't pull the map's outlines into the
 * start-up bundle. src/data/mapPins.ts re-exports them.
 */
import type { GuideChapterId } from './chapters';

export const PIN_LAYERS = [
  { id: 'story', label: 'Story' },
  { id: 'side', label: 'Side steps' },
  { id: 'detour', label: 'Detours' },
  { id: 'legendary', label: 'Legendaries' },
  { id: 'hideout', label: 'Hideouts' },
  { id: 'collectible', label: 'Collectibles' },
  { id: 'memorial', label: 'Memorials' },
  { id: 'pelt', label: 'Pelts needed' },
  { id: 'service', label: 'Trappers & fences' },
] as const;

export type PinLayer = (typeof PIN_LAYERS)[number]['id'];

/** Layers shown until the player changes them. */
export const DEFAULT_LAYERS: readonly PinLayer[] = ['story', 'side', 'detour', 'legendary', 'hideout', 'memorial', 'pelt'];

/** Check ids for a guide's extras (detours, companion activities, camp requests). */
export const guideExtraId = (chapter: GuideChapterId, kind: 'interlude' | 'companion' | 'request', id: string): string =>
  `guide.${chapter}.${kind}.${id}`;
