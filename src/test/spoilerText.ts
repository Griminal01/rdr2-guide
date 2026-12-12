/**
 * Test helpers for data written by hand: finds text that names something from
 * a later chapter. Used by every data module's tests.
 */
import { GRAPH } from '../data';
import { seriesKey } from '../data/compile';
import { STORY_CHAPTERS, type StoryChapter } from '../data/model';

export const chapterOrder = (c: string): number => {
  const i = (STORY_CHAPTERS as readonly string[]).indexOf(c);
  if (i < 0) throw new RangeError(`Unknown chapter "${c}"`);
  return i;
};

/** Every string inside a value, with the path to it. */
export function stringsIn(value: unknown, path = '$'): { path: string; text: string }[] {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => stringsIn(v, `${path}[${i}]`));
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => stringsIn(v, `${path}.${k}`));
  }
  return [];
}

/**
 * Titles that would give away something after `chapter`: route steps in later
 * chapters whose series has not started yet by `chapter`, long enough to be
 * distinctive (short titles such as "Pouring Forth Oil" parts are compared
 * whole, never as fragments).
 */
export function laterTitles(chapter: StoryChapter): string[] {
  const limit = chapterOrder(chapter);
  const seenSeries = new Set<string>();
  const later: string[] = [];
  for (const id of GRAPH.order) {
    const node = GRAPH.nodes.get(id);
    if (!node) continue;
    const order = chapterOrder(node.chapter);
    if (order <= limit) seenSeries.add(seriesKey(node.title));
  }
  for (const id of GRAPH.order) {
    const node = GRAPH.nodes.get(id);
    if (!node || chapterOrder(node.chapter) <= limit) continue;
    if (seenSeries.has(seriesKey(node.title))) continue;
    if (node.title.length >= 12 || node.title.split(/\s+/).length >= 3) later.push(node.title);
  }
  return [...new Set(later)];
}

/** Node ids from chapters after `chapter`, as a pattern. */
export function laterIdPattern(chapter: StoryChapter): RegExp | null {
  const later = STORY_CHAPTERS.filter((c) => chapterOrder(c) > chapterOrder(chapter));
  return later.length === 0 ? null : new RegExp(`(?:^|[^a-z0-9])(?:${later.join('|')})\\.[a-z]`);
}

/**
 * Camps of chapters after `chapter`: where the gang goes next is itself a
 * spoiler, so these names stay out of earlier text (and off the map).
 */
export function laterCamps(chapter: StoryChapter): string[] {
  const limit = chapterOrder(chapter);
  const earlier = new Set(GRAPH.chapters.filter((c) => chapterOrder(c.id) <= limit).map((c) => c.camp));
  return GRAPH.chapters
    .filter((c) => chapterOrder(c.id) > limit && !earlier.has(c.camp))
    .map((c) => c.camp);
}

/** Problems found: `[path, reason]` pairs. Empty when the value is clean. */
export function spoilersIn(value: unknown, chapter: StoryChapter): string[] {
  const titles = laterTitles(chapter).map((t) => t.toLowerCase());
  const camps = laterCamps(chapter).map((c) => c.toLowerCase());
  const ids = laterIdPattern(chapter);
  const issues: string[] = [];
  for (const { path, text } of stringsIn(value)) {
    const lower = text.toLowerCase();
    for (const t of titles) if (lower.includes(t)) issues.push(`${path}: names later step "${t}"`);
    for (const c of camps) if (lower.includes(c)) issues.push(`${path}: names a later camp, "${c}"`);
    if (ids?.test(text)) issues.push(`${path}: contains a later node id`);
  }
  return issues;
}

/** Placeholder or unfinished text. */
export const UNFINISHED = /\b(TODO|TBC|TBD|FIXME|lorem|ipsum|XXX)\b|\?\?\?/;

export const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Steps named after a place on the map (robbery targets such as a gunsmith or
 * a farm). The place is on the in-game map from the start, so naming it in a
 * location ("the card is in the back room of …") gives nothing away; the step
 * itself still stays hidden in the route and guides.
 */
export const PLACE_NAMED: ReadonlySet<string> = new Set(
  [...GRAPH.nodes.values()].filter((n) => n.kind === 'robbery' && !n.title.includes('(')).map((n) => n.id),
);
