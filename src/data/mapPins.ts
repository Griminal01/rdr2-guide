/**
 * Pins for the offline map, built from the other data modules: checklist items
 * with a spot, open chapter guides' steps and detours, hunting services and
 * the hunting grounds of pelts still needed. No pin data of its own beyond
 * that, so every pin's position comes from one gazetteer place.
 *
 * The map's firewall is `visiblePins`: a pin shows only when its chapter's
 * gate is open, its layer is switched on and the thing it points at is not
 * done yet. Pins for guide steps exist at all only for guides that are open
 * (their text is not even loaded otherwise), and map labels skip the camps of
 * chapters still behind a gate.
 */
import { GRAPH } from '.';
import { isChapterOpen, isGuideOpen, type GuideChapterId, type ResolvedGuide } from './chapters';
import { ANIMALS, SERVICES } from './hunting';
import type { ChecklistSection, StoryChapter } from './model';
import { PLACES, spotXY, type Place, type Spot } from './places';
import type { NodeKind } from '../engine/types';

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

export type PinTarget =
  | {
      readonly kind: 'node';
      readonly id: string;
      readonly chapter: GuideChapterId;
      readonly nodeKind: NodeKind;
      readonly number: number | null;
    }
  /** A ticked item in `state.checks`: a checklist entry or a guide extra. */
  | { readonly kind: 'check'; readonly id: string; readonly section: string; readonly chapter?: GuideChapterId }
  | { readonly kind: 'pelt'; readonly animal: string }
  | { readonly kind: 'service'; readonly id: string };

export interface MapPin {
  /** Internal and unique. Used as a React key; never rendered. */
  readonly key: string;
  readonly layer: PinLayer;
  readonly label: string;
  readonly sub: string;
  readonly x: number;
  readonly y: number;
  readonly unlock: StoryChapter;
  readonly target: PinTarget;
}

/** Check ids for a guide's extras (detours, companion activities, camp requests). */
export const guideExtraId = (chapter: GuideChapterId, kind: 'interlude' | 'companion' | 'request', id: string): string =>
  `guide.${chapter}.${kind}.${id}`;

const SECTION_LAYER: Readonly<Record<string, PinLayer>> = {
  'legendary-animals': 'legendary',
  'legendary-fish': 'legendary',
  'gang-hideouts': 'hideout',
  'memorial-sites': 'memorial',
  'cigarette-cards': 'collectible',
  'dinosaur-bones': 'collectible',
  'rock-carvings': 'collectible',
  dreamcatchers: 'collectible',
};

const at = (spot: Spot) => spotXY(spot);

export function checklistPins(sections: readonly ChecklistSection[]): MapPin[] {
  return sections.flatMap((section) =>
    section.groups.flatMap((group) =>
      group.items.flatMap((item): MapPin[] =>
        item.spot
          ? [
              {
                key: `check:${item.id}`,
                layer: SECTION_LAYER[section.id] ?? 'detour',
                label: item.name,
                sub: group.title === section.title ? section.title : `${section.title} · ${group.title}`,
                ...at(item.spot),
                unlock: item.unlock,
                target: { kind: 'check', id: item.id, section: section.id },
              },
            ]
          : [],
      ),
    ),
  );
}

export function guidePins(guide: ResolvedGuide): MapPin[] {
  const chapter = guide.chapter;
  const pins: MapPin[] = [];
  for (const entry of guide.order) {
    if (entry.type === 'step') {
      if (!entry.start.spot) continue;
      pins.push({
        key: `node:${entry.node}`,
        layer: entry.kind === 'main' ? 'story' : 'side',
        label: entry.title,
        sub: guide.title,
        ...at(entry.start.spot),
        unlock: chapter,
        target: { kind: 'node', id: entry.node, chapter, nodeKind: entry.kind, number: entry.number },
      });
    } else if (entry.spot) {
      const id = guideExtraId(chapter, 'interlude', entry.id);
      pins.push({
        key: `check:${id}`,
        layer: 'detour',
        label: entry.title,
        sub: `${guide.title} · Stop & do this`,
        ...at(entry.spot),
        unlock: chapter,
        target: { kind: 'check', id, section: 'guide', chapter },
      });
    }
  }
  for (const c of guide.companions) {
    if (!c.spot) continue;
    const id = guideExtraId(chapter, 'companion', c.id);
    pins.push({
      key: `check:${id}`,
      layer: 'detour',
      label: c.title,
      sub: `${guide.title} · With ${c.companion}`,
      ...at(c.spot),
      unlock: chapter,
      target: { kind: 'check', id, section: 'guide', chapter },
    });
  }
  return pins;
}

export function servicePins(): MapPin[] {
  const label = { trapper: 'Trapper', fence: 'Fence', butcher: 'Butcher', naturalist: 'Naturalist' } as const;
  return SERVICES.map((s) => ({
    key: `service:${s.id}`,
    layer: 'service',
    label: s.name,
    sub: label[s.kind],
    ...at(s.spot),
    unlock: s.unlock,
    target: { kind: 'service', id: s.id },
  }));
}

/** Hunting grounds for animals whose pelts open satchels still need. */
export function peltPins(stillNeeded: ReadonlyMap<string, number>): MapPin[] {
  return ANIMALS.filter((a) => (stillNeeded.get(a.id) ?? 0) > 0).flatMap((a) =>
    a.spots.map((spot, i) => ({
      key: `pelt:${a.id}:${i}`,
      layer: 'pelt' as const,
      label: a.name,
      sub: `Perfect pelts still needed: ${stillNeeded.get(a.id) ?? 0}`,
      ...at(spot),
      unlock: a.unlock,
      target: { kind: 'pelt' as const, animal: a.id },
    })),
  );
}

export interface PinFilter {
  readonly unlocked: Readonly<Record<string, number>>;
  readonly layers: ReadonlySet<PinLayer>;
  /**
   * Whether a route step is available to play now, from the spoiler-safe view.
   * A step pin shows only then: an open guide is not enough, because the
   * player may have opened it without reaching the step.
   */
  readonly isAvailableNode: (id: string) => boolean;
  /** Whether a ticked item (checklist entry, guide extra) is done. */
  readonly isChecked: (id: string) => boolean;
}

/**
 * The map's firewall: open chapters only, switched-on layers only, unfinished
 * things only, and route steps only once the player can play them.
 */
export function visiblePins(pins: readonly MapPin[], filter: PinFilter): MapPin[] {
  return pins.filter((pin) => {
    if (!filter.layers.has(pin.layer)) return false;
    if (!isChapterOpen(filter.unlocked, pin.unlock)) return false;
    const t = pin.target;
    switch (t.kind) {
      case 'node':
        return isGuideOpen(filter.unlocked, t.chapter) && filter.isAvailableNode(t.id);
      case 'check':
        if (t.chapter && !isGuideOpen(filter.unlocked, t.chapter)) return false;
        return !filter.isChecked(t.id);
      case 'pelt':
      case 'service':
        return true;
    }
  });
}

/**
 * Places to label on the map. A camp is a place like any other, except that
 * where the gang goes next is a spoiler: the camps of chapters still behind a
 * gate are not labelled.
 */
export function mapLabels(unlocked: Readonly<Record<string, number>>): Place[] {
  // Compared without case or punctuation, so "Beechers Hope" still matches.
  const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const open = (id: string) => isChapterOpen(unlocked, id as StoryChapter);
  const shown = new Set(GRAPH.chapters.filter((c) => open(c.id)).map((c) => key(c.camp)));
  const hidden = new Set(GRAPH.chapters.filter((c) => !open(c.id)).map((c) => key(c.camp)).filter((k) => !shown.has(k)));
  return PLACES.filter((p) => !hidden.has(key(p.name)));
}
