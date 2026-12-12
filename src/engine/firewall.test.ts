/**
 * The Spoiler Firewall: content from chapters the player has not reached (and
 * steps not yet revealed) must never reach search, recommendations, audits or
 * anything the UI renders. These tests walk the real route one story mission
 * at a time and check every boundary.
 */
import { describe, expect, it } from 'vitest';
import { createView, evaluate, type SpoilerSafeView } from './graph';
import { auditAll, preFinaleAudit, recommend } from './recommender';
import { searchView } from './search';
import { createEmptyState, FirewallError, recordDecision, setNodeDone } from './state';
import type { CompanionState, NodeDef } from './types';
import { GRAPH } from '../data';
import { TOY_SPOILERS, toyGraph } from './__fixtures__/toy-route';

/**
 * Hidden steps whose title may legitimately appear in visible text, and why.
 * Every entry is reviewed: the hidden step's id and title field are still
 * checked; only the free-text check is waived.
 */
const SAFE_MENTIONS: Readonly<Record<string, string>> = {
  'e2.anthony-foreman':
    'The Chapter IV choice names the man the player has just dealt with; the later bounty itself stays hidden.',
};

/** Everything the UI could possibly receive from the engine for a state. */
function engineOutput(view: SpoilerSafeView): string {
  return JSON.stringify({
    view: { ...view, byId: [...view.byId.entries()] },
    recommendations: recommend(view),
    audits: auditAll(view),
    preFinale: preFinaleAudit(view),
  });
}

/** Progress after finishing the first `n` story missions and everything before them. */
function stateAfterMains(n: number): CompanionState {
  const lastMain = GRAPH.mainline[n - 1];
  const completed: Record<string, number> = {};
  if (lastMain !== undefined) {
    const cut = GRAPH.position.get(lastMain) as number;
    for (const id of GRAPH.order.slice(0, cut + 1)) completed[id] = 1;
  }
  return { ...createEmptyState(), completed };
}

describe('Spoiler Firewall on the real route', () => {
  for (let n = 0; n <= GRAPH.mainline.length; n += 1) {
    const state = stateAfterMains(n);
    const progress = evaluate(GRAPH, state);
    const view = createView(GRAPH, state);
    const hidden: NodeDef[] = [...GRAPH.nodes.values()].filter((node) => !view.byId.has(node.id));
    const lockedChapters = GRAPH.chapters.filter((c) => !progress.reached.has(c.id));
    const label = `after ${n} story missions (${progress.current ?? 'complete'})`;

    it(`leaks nothing ${label}`, () => {
      const output = engineOutput(view);
      const visibleText = view.nodes.map((v) => v.title).join('\n');

      for (const node of hidden) {
        expect(output, `${node.id} id leaked`).not.toContain(`"${node.id}"`);
        expect(output, `${node.id} title leaked`).not.toContain(`"title":${JSON.stringify(node.title)}`);
        // A hidden title may legitimately be a substring of a visible one
        // ("A Fisher of Fish" vs "A Fisher of Fish (finish)"); only check the
        // titles that are distinctive.
        if (!visibleText.includes(node.title) && !(node.id in SAFE_MENTIONS)) {
          expect(output, `${node.id} title leaked`).not.toContain(node.title);
        }
      }
      for (const ch of lockedChapters) {
        expect(output, `${ch.id} title leaked`).not.toContain(`"${ch.title}"`);
        if (!visibleText.includes(ch.camp)) {
          expect(output, `${ch.id} camp leaked`).not.toContain(ch.camp);
        }
      }
    });

    it(`keeps hidden steps out of search and recommendations ${label}`, () => {
      const hiddenIds = new Set(hidden.map((h) => h.id));
      for (const rec of recommend(view)) expect(hiddenIds.has(rec.node.id)).toBe(false);
      for (const node of hidden) {
        const results = searchView(view, node.title);
        expect(results.some((r) => hiddenIds.has(r.id))).toBe(false);
        expect(results.some((r) => r.title === node.title)).toBe(false);
      }
    });
  }

  it('refuses to tick a locked or unrevealed step', () => {
    const state = stateAfterMains(10);
    const view = createView(GRAPH, state);
    const locked = [...GRAPH.nodes.values()].find((n) => !view.byId.has(n.id)) as NodeDef;
    expect(() => setNodeDone(view, state, locked.id, true, 1)).toThrow(FirewallError);
  });

  it('refuses to record a choice for a mission that is not done yet', () => {
    const view = createView(GRAPH, stateAfterMains(0));
    expect(() => recordDecision(view, createEmptyState(), 'final-choice', 'help', 1)).toThrow(FirewallError);
  });
});

describe('Spoiler Firewall on the toy route', () => {
  const g = toyGraph();

  it('keeps every chapter C string out of every engine output until chapter C is reached', () => {
    const states: CompanionState[] = [
      createEmptyState(),
      { ...createEmptyState(), completed: { 'a.m1': 1 } },
      { ...createEmptyState(), completed: { 'a.m1': 1, 'a.choice': 1, 'a.m2': 1, 'a.m3': 1 } },
      { ...createEmptyState(), completed: { 'a.m1': 1, 'a.choice': 1, 'a.m2': 1, 'a.m3': 1, 'b.m1': 1 } },
    ];
    for (const state of states) {
      const output = engineOutput(createView(g, state));
      for (const s of TOY_SPOILERS) expect(output).not.toContain(s);
    }
  });

  it('finds nothing when searching for locked content', () => {
    const view = createView(g, { ...createEmptyState(), completed: { 'a.m1': 1 } });
    expect(searchView(view, 'Hidden Treasure')).toEqual([]);
    expect(searchView(view, 'treasure')).toEqual([]);
    expect(searchView(view, 'Hidden Camp')).toEqual([]);
  });

  it('reveals chapter C once its gate is passed', () => {
    const state = {
      ...createEmptyState(),
      completed: { 'a.m1': 1, 'a.choice': 1, 'a.m2': 1, 'a.m3': 1, 'b.m1': 1, 'b.m2': 1 },
    };
    const view = createView(g, state);
    expect(view.byId.has('c.m1')).toBe(true);
    expect(searchView(view, 'secret finale').map((n) => n.id)).toEqual(['c.m1']);
    expect(view.byId.has('c.side')).toBe(false);
  });
});
