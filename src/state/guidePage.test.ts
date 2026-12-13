import { beforeAll, describe, expect, it } from 'vitest';
import { loadGuide, type ResolvedGuide } from '../data/chapters';
import { GRAPH } from '../data';
import { guideExtraId } from '../data/pinLayers';
import { createView } from '../engine/graph';
import { createEmptyState } from '../engine/state';
import type { CompanionState } from '../engine/types';
import { leadingDone, locate, openElsewhere, pageEntries, type PageEntry } from './guidePage';

/** Everything up to and including a route step done. */
function through(id: string): CompanionState {
  const cut = GRAPH.position.get(id) as number;
  return { ...createEmptyState(1), completed: Object.fromEntries(GRAPH.order.slice(0, cut + 1).map((n) => [n, 1])) };
}

const c1Finale = GRAPH.byChapter.get('c1')?.filter((id) => GRAPH.nodes.get(id)?.kind === 'main').at(-1) as string;
const C2_MAINLINE_POINTS = [c1Finale, ...GRAPH.mainline.filter((id) => GRAPH.nodes.get(id)?.chapter === 'c2')];
const FRESH = createEmptyState(1);
const firstMain = (chapter: string): string =>
  GRAPH.mainline.find((id) => GRAPH.nodes.get(id)?.chapter === chapter) as string;
/** A state with some route steps left unticked. */
const without = (state: CompanionState, ids: readonly string[]): CompanionState => ({
  ...state,
  completed: Object.fromEntries(Object.entries(state.completed).filter(([id]) => !ids.includes(id))),
});
/** The first side step of a chapter that is still open, not missed, when it alone is left unticked later on. */
function openSideStep(chapter: string): string {
  const later = through(firstMain('c4'));
  const id = GRAPH.byChapter.get(chapter)?.find((n) => {
    if (GRAPH.nodes.get(n)?.kind === 'main') return false;
    return createView(GRAPH, without(later, [n])).byId.get(n)?.status === 'available';
  });
  if (!id) throw new Error(`no open side step in ${chapter}`);
  return id;
}

let guide: ResolvedGuide;
beforeAll(async () => {
  guide = await loadGuide('c2', {});
});

const steps = (entries: readonly PageEntry[]) => entries.filter((e) => e.type === 'step');
const run = (state: CompanionState, over: { onHandbill?: string | null; checks?: Record<string, unknown> } = {}) => {
  const view = createView(GRAPH, state);
  return { view, entries: pageEntries({ chapter: 'c2', view, guide, checks: over.checks ?? {}, onHandbill: over.onHandbill ?? null }) };
};

describe('pageEntries', () => {
  it.each(C2_MAINLINE_POINTS)('lists every step of the chapter that is in the view exactly once, after %s', (id) => {
    const { view, entries } = run(through(id));
    const listed = steps(entries).filter((e) => !e.ahead).map((e) => e.id);
    expect([...listed].sort()).toEqual(view.nodes.filter((n) => n.chapter === 'c2').map((n) => n.id).sort());
    expect(new Set(entries.map((e) => e.key)).size).toBe(entries.length);
  });

  it('counts the same steps ahead as the view says are upcoming', () => {
    const { view, entries } = run(through('c2.good-honest-snake-oil'));
    const ahead = steps(entries).filter((e) => e.ahead);
    expect(ahead.length).toBeGreaterThan(0);
    expect(ahead.length).toBe(view.chapters.find((c) => c.id === 'c2')?.upcomingCount);
    expect(ahead.every((e) => e.type === 'step' && e.node === undefined && !e.done)).toBe(true);
  });

  it('leaves the step on the handbill out', () => {
    const state = through('c2.good-honest-snake-oil');
    const view = createView(GRAPH, state);
    const first = view.nodes.find((n) => n.chapter === 'c2' && n.status === 'available')?.id as string;
    const without = run(state, { onHandbill: first }).entries;
    expect(without.some((e) => e.type === 'step' && e.id === first)).toBe(false);
    expect(run(state).entries.some((e) => e.type === 'step' && e.id === first)).toBe(true);
    const noGuide = pageEntries({ chapter: 'c2', view, guide: undefined, checks: {}, onHandbill: first });
    expect(noGuide.some((e) => e.type === 'step' && e.id === first)).toBe(false);
  });

  it('shows an errand once the step before it is in the view, or once it is ticked', () => {
    const errandIndex = guide.order.findIndex((e, i) => e.type === 'interlude' && guide.order.slice(0, i).some((x) => x.type === 'step'));
    const errand = guide.order[errandIndex];
    const before = guide.order.slice(0, errandIndex).filter((e) => e.type === 'step').at(-1);
    if (errand?.type !== 'interlude' || before?.type !== 'step') throw new Error('c2 guide has no errand after a step');
    const key = guideExtraId('c2', 'interlude', errand.id);
    const find = (entries: PageEntry[]) => entries.find((e) => e.key === key);
    const unreached = run(FRESH);
    expect(find(unreached.entries)).toMatchObject({ type: 'errand', ahead: true, done: false });
    expect(find(run(FRESH, { checks: { [key]: 1 } }).entries)).toMatchObject({ ahead: false, done: true });
    expect(find(run(through(before.node)).entries)).toMatchObject({ ahead: false, done: false });
  });

  it('falls back to the view alone when there is no guide', () => {
    const view = createView(GRAPH, through(c1Finale));
    const entries = pageEntries({ chapter: 'c1', view, guide: undefined, checks: {}, onHandbill: null });
    expect(entries.length).toBe(view.nodes.filter((n) => n.chapter === 'c1').length);
    expect(entries.every((e) => e.type === 'step' && !e.ahead && e.guide === undefined && e.node !== undefined)).toBe(true);
  });

  it('lists nothing but entries ahead for a chapter that is not reached', () => {
    const { entries } = run(FRESH);
    expect(steps(entries).length).toBeGreaterThan(0);
    expect(steps(entries).every((e) => e.ahead && e.node === undefined)).toBe(true);
  });
});

describe('leadingDone', () => {
  const step = (id: string, done: boolean, ahead = false): PageEntry => ({ type: 'step', key: `node:${id}`, id, node: undefined, guide: undefined, done, ahead });

  it('folds a run of three or more finished entries at the head', () => {
    const out = leadingDone([step('a', true), step('b', true), step('c', true), step('d', false), step('e', true)]);
    expect([...out]).toEqual(['node:a', 'node:b', 'node:c']);
  });
  it('folds nothing for a run of two', () => {
    expect(leadingDone([step('a', true), step('b', true), step('c', false)]).size).toBe(0);
  });
  it('stops at the first unfinished entry and ignores entries ahead', () => {
    const out = leadingDone([step('a', true), step('x', false, true), step('b', true), step('c', true), step('d', false)]);
    expect([...out]).toEqual(['node:a', 'node:b', 'node:c']);
    expect(leadingDone([step('a', true), step('b', true), step('c', false), step('d', true), step('e', true), step('f', true)]).size).toBe(0);
  });
  it('folds a chapter that is entirely finished', () => {
    expect(leadingDone([step('a', true), step('b', true), step('c', true)]).size).toBe(3);
  });
  const errand = (id: string, done: boolean, ahead = false): PageEntry => ({
    type: 'errand',
    key: `errand:${id}`,
    errand: { type: 'interlude', id, title: id, why: '', steps: [] },
    done,
    ahead,
  });
  it('folds past an unticked errand, leaving the errand listed, up to the first unfinished step', () => {
    const out = leadingDone([
      step('a', true),
      errand('x', false),
      step('b', true),
      errand('y', true),
      step('c', true),
      step('d', false),
      step('e', true),
    ]);
    expect([...out]).toEqual(['node:a', 'node:b', 'errand:y', 'node:c']);
  });
  it('counts only the folded entries towards three', () => {
    expect(leadingDone([step('a', true), errand('x', false), step('b', true), step('c', false)]).size).toBe(0);
  });
  it('folds every finished entry when no step is left unfinished', () => {
    const out = leadingDone([step('a', true), errand('x', false), step('b', true), step('c', true)]);
    expect([...out]).toEqual(['node:a', 'node:b', 'node:c']);
  });
});

describe('locate', () => {
  let onHandbill: string;
  let entries: PageEntry[];
  let doneStep: PageEntry;
  let aheadStep: PageEntry;
  beforeAll(() => {
    const view = createView(GRAPH, through('c2.good-honest-snake-oil'));
    onHandbill = view.nodes.find((n) => n.chapter === 'c2' && n.status === 'available')?.id as string;
    entries = pageEntries({ chapter: 'c2', view, guide, checks: {}, onHandbill });
    doneStep = entries.find((e) => e.type === 'step' && e.done) as PageEntry;
    aheadStep = entries.find((e) => e.type === 'step' && e.ahead) as PageEntry;
  });
  const page = (folded: ReadonlySet<string>) => ({ chapter: 'c2' as const, entries, folded, onHandbill, guide });

  it('finds the handbill, a listed row, a folded row, a row ahead, a gang activity and a camp request', () => {
    expect(locate(`node:${onHandbill}`, page(new Set()))).toBe('handbill');
    expect(locate(doneStep.key, page(new Set()))).toBe('list');
    expect(locate(doneStep.key, page(new Set([doneStep.key])))).toBe('folded');
    expect(locate(aheadStep.key, page(new Set()))).toBe('ahead');
    const companion = guide.companions[0];
    const request = guide.campRequests[0];
    if (!companion || !request) throw new Error('c2 guide has no gang activity or camp request');
    expect(locate(guideExtraId('c2', 'companion', companion.id), page(new Set()))).toBe('gang');
    expect(locate(guideExtraId('c2', 'request', request.id), page(new Set()))).toBe('requests');
  });
  it('returns null for a key that is not on this chapter’s page', () => {
    expect(locate('node:c1.nothing', page(new Set()))).toBeNull();
    expect(locate(guideExtraId('c2', 'companion', 'nobody'), page(new Set()))).toBeNull();
    expect(locate(`node:${onHandbill}`, { ...page(new Set()), onHandbill: null, guide: undefined })).toBeNull();
  });
});

describe('openElsewhere', () => {
  it('counts available steps outside the current chapter and names the first chapter', () => {
    const view = createView(GRAPH, through('c2.good-honest-snake-oil'));
    const expected = view.nodes.filter((n) => n.chapter !== view.current && n.status === 'available');
    const out = openElsewhere(view);
    expect(out.count).toBe(expected.length);
    expect(out.chapter).toBe(expected.length > 0 ? view.chapters.find((c) => expected.some((n) => n.chapter === c.id))?.id : null);
  });
  it('is zero for a fresh game', () =>
    expect(openElsewhere(createView(GRAPH, FRESH))).toEqual({ count: 0, chapter: null, chapters: 0 }));
  it('counts how many earlier chapters have open steps, and names the first', () => {
    const one = createView(GRAPH, without(through(firstMain('c4')), [openSideStep('c2')]));
    expect(openElsewhere(one)).toEqual({ count: 1, chapter: 'c2', chapters: 1 });
    const two = createView(GRAPH, without(through(firstMain('c4')), [openSideStep('c2'), openSideStep('c3')]));
    expect(openElsewhere(two)).toEqual({ count: 2, chapter: 'c2', chapters: 2 });
  });
  it('leaves out a step a recorded choice rules out', () => {
    const view = createView(GRAPH, without(through(firstMain('c4')), [openSideStep('c2'), openSideStep('c3')]));
    const ruledOut = openSideStep('c3');
    // No such step sits in an earlier chapter in today's data, so mark one as a recorded choice would.
    const nodes = view.nodes.map((n) => (n.id === ruledOut ? { ...n, unavailable: true } : n));
    const out = openElsewhere({ ...view, nodes, byId: new Map(nodes.map((n) => [n.id, n])) });
    expect(out).toEqual({ count: 1, chapter: 'c2', chapters: 1 });
  });
  it('measures against the last chapter reached once the story is finished', () => {
    const state: CompanionState = { ...createEmptyState(1), completed: Object.fromEntries(GRAPH.mainline.map((id) => [id, 1])) };
    const view = createView(GRAPH, state);
    expect(view.current).toBeNull();
    const home = view.chapters.at(-1)?.id;
    const expected = view.nodes.filter((n) => n.chapter !== home && n.status === 'available');
    const out = openElsewhere(view);
    expect(out.count).toBe(expected.length);
    expect(out.chapter).toBe(expected.length > 0 ? view.chapters.find((c) => expected.some((n) => n.chapter === c.id))?.id : null);
  });
});
