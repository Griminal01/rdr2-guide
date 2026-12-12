/**
 * Reference data (hunting, checklists, collectibles, memorials) is shown as
 * soon as its `unlock` chapter is open, without the per-step reveal the route
 * and guides have. So its text must not name route steps the player may not
 * have reached: nothing from Chapter II on for entries open from the start
 * (Chapter II is open by default, but its steps unlock one by one), and
 * nothing from a later chapter for gated entries. Graves are exempt: their
 * titles are only names, as are robberies named after a place on the map.
 */
import { describe, expect, it } from 'vitest';
import { GRAPH } from '.';
import { OFFICIAL_100, SECTIONS, loadMemorialSites } from './completion';
import { ANIMALS, CLEAN_KILL, KEEP_NOTES, SATCHELS, SERVICES, TRINKETS } from './hunting';
import { STORY_CHAPTERS } from './model';
import { PLACE_NAMED } from '../test/spoilerText';

const rank = (chapter: string): number => STORY_CHAPTERS.indexOf(chapter as (typeof STORY_CHAPTERS)[number]);
const NAMED = [...GRAPH.nodes.values()].filter(
  (n) => n.kind !== 'grave' && !PLACE_NAMED.has(n.id) && n.title.length >= 6,
);

/** Every string with the `unlock` of the nearest entry that holds it. */
function strings(value: unknown, unlock: string, path: string, out: { path: string; text: string; unlock: string }[]) {
  if (typeof value === 'string') out.push({ path, text: value, unlock });
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, unlock, `${path}[${i}]`, out));
  else if (value !== null && typeof value === 'object') {
    const own = (value as { unlock?: unknown }).unlock;
    const u = typeof own === 'string' ? own : unlock;
    for (const [k, v] of Object.entries(value)) if (k !== 'unlock') strings(v, u, `${path}.${k}`, out);
  }
  return out;
}

function earlyNames(value: unknown, unlock: string, path: string): string[] {
  const problems: string[] = [];
  for (const s of strings(value, unlock, path, [])) {
    // Chapter II's steps unlock one by one, so entries open from the start may
    // name only Chapter I; a gated entry may name its own chapter and earlier.
    const limit = rank(s.unlock) <= rank('c2') ? rank('c1') : rank(s.unlock);
    for (const n of NAMED) {
      if (rank(n.chapter) > limit && s.text.includes(n.title)) problems.push(`${s.path} (${s.unlock}) names "${n.title}"`);
    }
  }
  return problems;
}

describe('reference text names no step the player may not have reached', () => {
  it.each([
    ['ANIMALS', ANIMALS],
    ['SATCHELS', SATCHELS],
    ['TRINKETS', TRINKETS],
    ['CLEAN_KILL', CLEAN_KILL],
    ['SERVICES', SERVICES],
    ['KEEP_NOTES', KEEP_NOTES],
    ['OFFICIAL_100', OFFICIAL_100],
    ['SECTIONS', SECTIONS],
  ] as const)('%s', (name, value) => {
    expect(earlyNames(value, 'c1', name)).toEqual([]);
  });

  it('memorial sites', async () => {
    expect(earlyNames(await loadMemorialSites(), 'e1', 'MEMORIAL_SITES')).toEqual([]);
  });
});
