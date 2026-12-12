/**
 * Validates every chapter guide against the route: complete coverage in route
 * order, valid places, consistent choices and reminders, and no spoilers from
 * later chapters. Run one chapter with `npx vitest run src/data/chapters -t c3`.
 */
import { describe, expect, it } from 'vitest';
import { GRAPH } from '..';
import { PLACE_BY_ID, type Spot } from '../places';
import { KEBAB, PLACE_NAMED, spoilersIn, stringsIn, UNFINISHED } from '../../test/spoilerText';
import ch2 from './ch2';
import ch3 from './ch3';
import ch4 from './ch4';
import ch5 from './ch5';
import ch6 from './ch6';
import ep1 from './ep1';
import ep2 from './ep2';
import { GUIDE_CHAPTERS, type ChapterGuide, type GuideChapterId, type GuideChoice, type StepGuide } from './types';

const GUIDES: Readonly<Record<GuideChapterId, ChapterGuide>> = { c2: ch2, c3: ch3, c4: ch4, c5: ch5, c6: ch6, e1: ep1, e2: ep2 };

const stepsOf = (g: ChapterGuide): StepGuide[] => g.order.filter((e): e is StepGuide => e.type === 'step');

/** Every choice in every guide, with the step that makes it. */
const ALL_CHOICES = new Map<string, { choice: GuideChoice; node: string; chapter: GuideChapterId }[]>();
for (const chapter of GUIDE_CHAPTERS) {
  for (const step of stepsOf(GUIDES[chapter])) {
    for (const choice of step.choices ?? []) {
      const list = ALL_CHOICES.get(choice.id) ?? [];
      list.push({ choice, node: step.node, chapter });
      ALL_CHOICES.set(choice.id, list);
    }
  }
}

function spotsIn(value: unknown): Spot[] {
  if (Array.isArray(value)) return value.flatMap(spotsIn);
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const own = typeof obj['place'] === 'string' ? [obj as unknown as Spot] : [];
    return [...own, ...Object.values(obj).flatMap(spotsIn)];
  }
  return [];
}

describe.each(GUIDE_CHAPTERS)('chapter guide %s', (chapter) => {
  const guide = GUIDES[chapter];
  const steps = stepsOf(guide);
  const routeNodes = GRAPH.byChapter.get(chapter) ?? [];

  it(`${chapter}: is labelled with its own chapter and has an introduction`, () => {
    expect(guide.chapter).toBe(chapter);
    expect(guide.intro.trim().length).toBeGreaterThan(40);
  });

  it(`${chapter}: covers every route step exactly once, in route order`, () => {
    const ids = steps.map((s) => s.node);
    const unknown = ids.filter((id) => GRAPH.nodes.get(id)?.chapter !== chapter);
    expect(unknown, 'steps not in this chapter of the route').toEqual([]);
    expect(new Set(ids).size, 'duplicated steps').toBe(ids.length);
    expect([...routeNodes].filter((id) => !ids.includes(id)), 'route steps with no guide entry').toEqual([]);
    const positions = ids.map((id) => GRAPH.position.get(id) ?? -1);
    const outOfOrder = ids.filter((_id, i) => i > 0 && (positions[i] ?? 0) < (positions[i - 1] ?? 0));
    expect(outOfOrder, 'steps out of route order').toEqual([]);
  });

  it(`${chapter}: gives every step a start and practical tactics`, () => {
    for (const s of steps) {
      expect(s.start.text.trim(), s.node).not.toBe('');
      expect(s.tactics.length, `${s.node} tactics`).toBeGreaterThanOrEqual(1);
      expect(s.tactics.length, `${s.node} tactics`).toBeLessThanOrEqual(6);
    }
  });

  it(`${chapter}: uses unique kebab-case ids for interludes, companions and requests`, () => {
    const interludes = guide.order.filter((e) => e.type === 'interlude').map((e) => e.id);
    for (const list of [interludes, guide.companions.map((c) => c.id), guide.campRequests.map((r) => r.id)]) {
      expect(new Set(list).size).toBe(list.length);
      for (const id of list) expect(id).toMatch(KEBAB);
    }
    for (const e of guide.order) {
      if (e.type === 'interlude') expect(e.title, e.id).not.toMatch(/^stop\b/i);
    }
  });

  it(`${chapter}: pins only to known places`, () => {
    const unknown = spotsIn(guide).filter((s) => !PLACE_BY_ID.has(s.place));
    expect(unknown.map((s) => s.place)).toEqual([]);
  });

  it(`${chapter}: has consistent choices`, () => {
    for (const s of steps) {
      for (const c of s.choices ?? []) {
        expect(c.id).toMatch(KEBAB);
        expect(ALL_CHOICES.get(c.id)?.length, `choice "${c.id}" defined more than once`).toBe(1);
        const optionIds = c.options.map((o) => o.id);
        expect(optionIds.length, c.id).toBeGreaterThanOrEqual(2);
        expect(new Set(optionIds).size, c.id).toBe(optionIds.length);
        for (const o of optionIds) expect(o).toMatch(KEBAB);
        expect(optionIds, `${c.id} best`).toContain(c.best);
        const engine = GRAPH.decisions.get(c.id);
        if (engine) {
          expect(s.node, `${c.id} must sit on the engine decision's step`).toBe(engine.node);
          expect([...optionIds].sort()).toEqual(engine.def.options.map((o) => o.id).sort());
        }
      }
    }
  });

  it(`${chapter}: reminds only about earlier, known choices`, () => {
    for (const s of steps) {
      for (const r of s.reminders ?? []) {
        const site = ALL_CHOICES.get(r.choice)?.[0];
        const engine = GRAPH.decisions.get(r.choice);
        expect(site ?? engine, `${s.node}: unknown choice "${r.choice}"`).toBeDefined();
        const node = site?.node ?? engine?.node ?? '';
        const options = site ? site.choice.options.map((o) => o.id) : (engine?.def.options.map((o) => o.id) ?? []);
        expect(GRAPH.position.get(node) ?? Infinity, `${s.node}: reminder must come after its choice`).toBeLessThan(
          GRAPH.position.get(s.node) ?? -1,
        );
        for (const o of r.options ?? []) expect(options, `${s.node}: ${r.choice}`).toContain(o);
      }
    }
  });

  it(`${chapter}: has no unfinished or empty text`, () => {
    for (const { path, text } of stringsIn(guide)) {
      expect(text, path).not.toMatch(UNFINISHED);
      expect(text.trim(), path).not.toBe('');
      expect(text.length, path).toBeLessThanOrEqual(700);
    }
  });

  it(`${chapter}: gives nothing away from later chapters`, () => {
    expect(spoilersIn(guide, chapter)).toEqual([]);
  });

  it(`${chapter}: never names a step before the point where the text is shown`, () => {
    expect(earlyMentions(guide)).toEqual([]);
  });
});

/**
 * Inside a guide, step names stay hidden until the player reaches the step or
 * taps to show it, so no other text may give them away early: a step's own
 * text may name itself and earlier steps, an interlude the steps before it,
 * and the intro, companion activities and camp requests (shown from the start)
 * none of the chapter's steps. Graves are exempt (their titles are only names),
 * as are robberies named after a place on the map.
 */
function earlyMentions(guide: ChapterGuide): string[] {
  const named = [...GRAPH.nodes.values()].filter(
    (n) => n.kind !== 'grave' && !PLACE_NAMED.has(n.id) && n.title.length >= 6,
  );
  const out: string[] = [];
  const check = (where: string, value: unknown, upTo: number) => {
    for (const { path, text } of stringsIn(value, where)) {
      for (const n of named) {
        if ((GRAPH.position.get(n.id) ?? -1) > upTo && text.includes(n.title)) out.push(`${path} names "${n.title}"`);
      }
    }
  };
  const positions = stepsOf(guide).map((s) => GRAPH.position.get(s.node) ?? 0);
  const before = Math.min(...positions) - 1;
  let last = before;
  for (const entry of guide.order) {
    if (entry.type === 'step') {
      last = GRAPH.position.get(entry.node) ?? last;
      check(entry.node, { ...entry, node: '' }, last);
    } else {
      check(`interlude ${entry.id}`, entry, last);
    }
  }
  check('intro', guide.intro, before);
  check('companions', guide.companions, before);
  check('campRequests', guide.campRequests, before);
  return out;
}
