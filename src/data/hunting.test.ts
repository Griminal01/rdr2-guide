import { describe, expect, it } from 'vitest';
import { ANIMALS, CLEAN_KILL, KEEP_NOTES, SATCHELS, SERVICES, TRINKETS } from './hunting';
import { SECTIONS } from './completion';
import { STORY_CHAPTERS } from './model';
import { PLACE_BY_ID } from './places';
import { KEBAB, spoilersIn, stringsIn, UNFINISHED } from '../test/spoilerText';

const unique = (ids: readonly string[]) => expect(new Set(ids).size).toBe(ids.length);

describe('hunting data', () => {
  it('has all seven of Pearson’s satchels, the last needing the other six', () => {
    expect(SATCHELS).toHaveLength(7);
    unique(SATCHELS.map((s) => s.id));
    const legend = SATCHELS.filter((s) => (s.needsSatchels?.length ?? 0) > 0);
    expect(legend).toHaveLength(1);
    expect([...(legend[0]?.needsSatchels ?? [])].sort()).toEqual(
      SATCHELS.filter((s) => s !== legend[0])
        .map((s) => s.id)
        .sort(),
    );
  });

  it('asks only for animals it describes, in positive amounts', () => {
    const animals = new Set(ANIMALS.map((a) => a.id));
    for (const s of SATCHELS) {
      expect(s.id).toMatch(KEBAB);
      expect(s.needs.length, s.id).toBeGreaterThan(0);
      for (const n of s.needs) {
        expect(animals, `${s.id}: ${n.animal}`).toContain(n.animal);
        expect(n.count).toBeGreaterThan(0);
        expect(n.item).toMatch(/pelt|skin|hide|feather|carcass/i);
      }
    }
  });

  it('describes every animal with a size and at least one known place', () => {
    unique(ANIMALS.map((a) => a.id));
    for (const a of ANIMALS) {
      expect(a.id).toMatch(KEBAB);
      expect(['small', 'moderate', 'large']).toContain(a.size);
      expect(a.spots.length, a.id).toBeGreaterThan(0);
      for (const s of a.spots) expect(PLACE_BY_ID.has(s.place), `${a.id}: ${s.place}`).toBe(true);
      expect(STORY_CHAPTERS).toContain(a.unlock);
    }
  });

  it('lists talismans and trinkets with real ingredients', () => {
    expect(TRINKETS.length).toBeGreaterThan(10);
    unique(TRINKETS.map((t) => t.id));
    const legendaryIds = new Set(
      SECTIONS.find((s) => s.id === 'legendary-animals')?.groups.flatMap((g) => g.items.map((i) => i.id)) ?? [],
    );
    for (const t of TRINKETS) {
      expect(t.id).toMatch(KEBAB);
      expect(['talisman', 'trinket']).toContain(t.kind);
      expect(t.price).toBeGreaterThanOrEqual(0);
      expect(t.ingredients.length, t.id).toBeGreaterThan(0);
      for (const i of t.ingredients) {
        expect(i.count).toBeGreaterThan(0);
        if (i.legendary !== undefined) expect(legendaryIds, `${t.id}: ${i.legendary}`).toContain(i.legendary);
      }
    }
    expect(TRINKETS.some((t) => t.ingredients.some((i) => i.kind === 'jewellery'))).toBe(true);
  });

  it('keeps advice only for items some recipe needs', () => {
    const needed = new Set(TRINKETS.flatMap((t) => t.ingredients.map((i) => i.item)));
    for (const item of Object.keys(KEEP_NOTES)) expect(needed, item).toContain(item);
  });

  it('covers every size of animal in the clean-kill matrix', () => {
    expect(CLEAN_KILL.map((r) => r.size).sort()).toEqual(['large', 'legendary', 'moderate', 'small']);
    for (const r of CLEAN_KILL) {
      expect(r.best.length, r.size).toBeGreaterThan(0);
      expect(r.avoid.length, r.size).toBeGreaterThan(0);
    }
  });

  it('places trappers and fences on the map', () => {
    unique(SERVICES.map((s) => s.id));
    expect(SERVICES.some((s) => s.kind === 'trapper')).toBe(true);
    expect(SERVICES.some((s) => s.kind === 'fence')).toBe(true);
    for (const s of SERVICES) expect(PLACE_BY_ID.has(s.spot.place), s.id).toBe(true);
  });

  it('has no unfinished text and nothing from later chapters in early entries', () => {
    const all = { ANIMALS, SATCHELS, TRINKETS, CLEAN_KILL, SERVICES, KEEP_NOTES };
    for (const { path, text } of stringsIn(all)) {
      expect(text, path).not.toMatch(UNFINISHED);
      expect(text.trim(), path).not.toBe('');
    }
    for (const list of [ANIMALS, SATCHELS, TRINKETS, SERVICES]) {
      for (const entry of list) expect(spoilersIn(entry, entry.unlock), entry.id).toEqual([]);
    }
  });
});
