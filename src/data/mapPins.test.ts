import { describe, expect, it } from 'vitest';
import { GRAPH } from '.';
import { GUIDE_CHAPTERS, loadGuide } from './chapters';
import { SECTIONS, loadMemorialSites } from './completion';
import { ANIMALS } from './hunting';
import {
  DEFAULT_LAYERS,
  PIN_LAYERS,
  checklistPins,
  guidePins,
  mapLabels,
  peltPins,
  servicePins,
  visiblePins,
  type MapPin,
  type PinFilter,
} from './mapPins';
import { PLACES, WORLD } from './places';

const ALL_LAYERS = new Set(PIN_LAYERS.map((l) => l.id));
const ALL_OPEN = Object.fromEntries(GUIDE_CHAPTERS.map((id) => [id, 1]));

const pin = (over: Partial<MapPin> & Pick<MapPin, 'target'>): MapPin => ({
  key: `test:${Math.random()}`,
  layer: 'detour',
  label: 'A pin',
  sub: '',
  x: 0,
  y: 0,
  unlock: 'c2',
  ...over,
});

const filter = (over: Partial<PinFilter> = {}): PinFilter => ({
  unlocked: {},
  layers: ALL_LAYERS,
  isAvailableNode: () => true,
  isChecked: () => false,
  ...over,
});

describe('the map firewall', () => {
  it('hides pins from parts of the story whose gate is closed', () => {
    const early = pin({ unlock: 'c1', target: { kind: 'check', id: 'a.b', section: 'a' } });
    const now = pin({ unlock: 'c2', target: { kind: 'check', id: 'a.c', section: 'a' } });
    const later = pin({ unlock: 'c3', target: { kind: 'check', id: 'a.d', section: 'a' } });
    expect(visiblePins([early, now, later], filter())).toEqual([early, now]);
    expect(visiblePins([early, now, later], filter({ unlocked: { c3: 1 } }))).toEqual([early, now, later]);
    // A gate opened out of order does not count.
    expect(visiblePins([later], filter({ unlocked: { c4: 1 } }))).toEqual([]);
  });

  it('shows a route step only while it is available in the spoiler-safe view', () => {
    const step = pin({
      layer: 'story',
      target: { kind: 'node', id: 'c2.some-step', chapter: 'c2', nodeKind: 'main', number: 9 },
    });
    expect(visiblePins([step], filter({ isAvailableNode: () => true }))).toEqual([step]);
    expect(visiblePins([step], filter({ isAvailableNode: () => false }))).toEqual([]);
    const gated = pin({
      layer: 'story',
      unlock: 'c3',
      target: { kind: 'node', id: 'c3.some-step', chapter: 'c3', nodeKind: 'main', number: 20 },
    });
    expect(visiblePins([gated], filter({ isAvailableNode: () => true }))).toEqual([]);
  });

  it('hides ticked items, guide extras of closed guides and switched-off layers', () => {
    const done = pin({ target: { kind: 'check', id: 'x.done', section: 'x' } });
    const open = pin({ target: { kind: 'check', id: 'x.open', section: 'x' } });
    const extra = pin({ unlock: 'c1', target: { kind: 'check', id: 'guide.c3.interlude.y', section: 'guide', chapter: 'c3' } });
    const service = pin({ layer: 'service', target: { kind: 'service', id: 's' } });
    const shown = visiblePins([done, open, extra, service], filter({ isChecked: (id) => id === 'x.done', layers: new Set(DEFAULT_LAYERS) }));
    expect(shown).toEqual([open]);
  });

  it('never labels the camp of a chapter that is still behind its gate', () => {
    const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const camps = GRAPH.chapters.filter((c) => !['c1', 'c2'].includes(c.id)).map((c) => key(c.camp));
    const shut = mapLabels({}).map((p) => key(p.name));
    for (const camp of camps) expect(shut).not.toContain(camp);
    // Every camp of a gated chapter that is on the map really is in the gazetteer, and hidden.
    expect(PLACES.filter((p) => camps.includes(key(p.name))).length).toBeGreaterThan(0);
    const open = mapLabels(ALL_OPEN).map((p) => p.name.toLowerCase());
    expect(open.length).toBe(PLACES.length);
  });
});

describe('pins built from the data', () => {
  it('gives every pin a unique key and a position on the map', async () => {
    const guides = await Promise.all(GUIDE_CHAPTERS.map((id) => loadGuide(id, ALL_OPEN)));
    const memorials = await loadMemorialSites();
    const all = [
      ...checklistPins([...SECTIONS, memorials]),
      ...guides.flatMap(guidePins),
      ...servicePins(),
      ...peltPins(new Map(ANIMALS.map((a) => [a.id, 1]))),
    ];
    const keys = new Set<string>();
    for (const p of all) {
      expect(keys.has(p.key), p.key).toBe(false);
      keys.add(p.key);
      expect(p.x, p.key).toBeGreaterThanOrEqual(WORLD.minX);
      expect(p.x, p.key).toBeLessThanOrEqual(WORLD.maxX);
      expect(p.y, p.key).toBeGreaterThanOrEqual(WORLD.minY);
      expect(p.y, p.key).toBeLessThanOrEqual(WORLD.maxY);
      expect(p.label.trim(), p.key).not.toBe('');
    }
  });

  it('puts pelt pins only on animals still needed', () => {
    const [first] = ANIMALS;
    if (!first) return;
    const pins = peltPins(new Map([[first.id, 2]]));
    expect(pins.every((p) => p.target.kind === 'pelt' && p.target.animal === first.id)).toBe(true);
    expect(pins.length).toBe(first.spots.length);
    expect(peltPins(new Map())).toEqual([]);
  });
});
