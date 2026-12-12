import { describe, expect, it } from 'vitest';
import { loadMemorialSites, OFFICIAL_100, SECTIONS } from './completion';
import type { ChecklistSection } from './model';
import { STORY_CHAPTERS } from './model';
import { PLACE_BY_ID } from './places';
import { KEBAB, spoilersIn, stringsIn, UNFINISHED } from '../test/spoilerText';

const LEGENDARY_ANIMALS = [
  'bharati-grizzly-bear',
  'beaver',
  'boar',
  'buck',
  'bull-gator',
  'cougar',
  'coyote',
  'elk',
  'fox',
  'moose',
  'panther',
  'pronghorn',
  'ram',
  'tatanka-bison',
  'white-bison',
  'wolf',
].map((s) => `legendary-animals.${s}`);

const section = (id: string): ChecklistSection | undefined => SECTIONS.find((s) => s.id === id);
const items = (s: ChecklistSection | undefined) => s?.groups.flatMap((g) => g.items) ?? [];

function checkSection(s: ChecklistSection) {
  expect(s.id).toMatch(KEBAB);
  expect(STORY_CHAPTERS).toContain(s.unlock);
  expect(['required', 'partly', 'not-required']).toContain(s.for100);
  const groupIds = s.groups.map((g) => g.id);
  expect(new Set(groupIds).size, s.id).toBe(groupIds.length);
  for (const g of s.groups) {
    expect(g.id).toMatch(KEBAB);
    for (const i of g.items) {
      expect(i.id.startsWith(`${s.id}.`), i.id).toBe(true);
      expect(i.id.slice(s.id.length + 1)).toMatch(KEBAB);
      expect(STORY_CHAPTERS).toContain(i.unlock);
      if (i.spot) expect(PLACE_BY_ID.has(i.spot.place), `${i.id}: ${i.spot.place}`).toBe(true);
      expect(spoilersIn(i, i.unlock), i.id).toEqual([]);
    }
  }
  for (const { path, text } of stringsIn(s)) {
    expect(text, `${s.id} ${path}`).not.toMatch(UNFINISHED);
    expect(text.trim(), `${s.id} ${path}`).not.toBe('');
  }
}

describe('completion checklists', () => {
  it('has unique, permanent ids', () => {
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
    const all = SECTIONS.flatMap((s) => items(s).map((i) => i.id));
    expect(new Set(all).size).toBe(all.length);
  });

  it.each([
    ['legendary-animals', 16],
    ['legendary-fish', 13],
    ['dinosaur-bones', 30],
    ['rock-carvings', 10],
    ['dreamcatchers', 20],
    ['cigarette-cards', 144],
    ['challenges', 90],
  ] as const)('lists all of %s (%i)', (id, count) => {
    expect(items(section(id))).toHaveLength(count);
  });

  it('uses the agreed legendary animal ids', () => {
    expect(
      items(section('legendary-animals'))
        .map((i) => i.id)
        .sort(),
    ).toEqual([...LEGENDARY_ANIMALS].sort());
  });

  it('splits cigarette cards into 12 sets of 12 and challenges into 9 sets of 10', () => {
    expect(section('cigarette-cards')?.groups.map((g) => g.items.length)).toEqual(Array(12).fill(12));
    expect(section('challenges')?.groups.map((g) => g.items.length)).toEqual(Array(9).fill(10));
  });

  it('includes gang hideouts', () => {
    expect(items(section('gang-hideouts')).length).toBeGreaterThan(3);
  });

  it.each(SECTIONS.map((s) => [s.id, s] as const))('validates section %s', (_id, s) => checkSection(s));

  it('keeps memorial sites out of the eager sections and behind the epilogue', async () => {
    expect(section('memorial-sites')).toBeUndefined();
    const memorials = await loadMemorialSites();
    expect(memorials.id).toBe('memorial-sites');
    expect(memorials.unlock).toBe('e1');
    expect(items(memorials).length).toBeGreaterThan(3);
    for (const i of items(memorials)) expect(i.unlock).toBe('e1');
    checkSection(memorials);
  });

  it('maps the official 100% breakdown onto what the app tracks', () => {
    expect(OFFICIAL_100.length).toBeGreaterThan(3);
    const known = new Set([...SECTIONS.map((s) => s.id), 'memorial-sites', 'route']);
    for (const e of OFFICIAL_100) {
      expect(e.id).toMatch(KEBAB);
      if (e.trackedIn !== null) expect(known, e.id).toContain(e.trackedIn);
      expect(spoilersIn(e, e.unlock), e.id).toEqual([]);
    }
  });
});
