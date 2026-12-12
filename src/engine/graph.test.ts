import { describe, expect, it } from 'vitest';
import { buildGraph, createView, evaluate, GraphError } from './graph';
import { createEmptyState } from './state';
import type { ChapterDef, CompanionState, NodeDef } from './types';
import { TOY_CHAPTERS, TOY_NODES, toyGraph } from './__fixtures__/toy-route';
import { GRAPH } from '../data';
import snapshot from './__fixtures__/v1-route-snapshot.json';

const done = (...ids: string[]): CompanionState => ({
  ...createEmptyState(),
  completed: Object.fromEntries(ids.map((id) => [id, 1])),
});

const issuesOf = (chapters: readonly ChapterDef[], nodes: readonly NodeDef[]): readonly string[] => {
  try {
    buildGraph(chapters, nodes);
  } catch (e) {
    if (e instanceof GraphError) return e.issues;
    throw e;
  }
  return [];
};

const withNode = (patch: Partial<NodeDef> & { id: string }): NodeDef[] => {
  const existing = TOY_NODES.findIndex((n) => n.id === patch.id);
  const nodes = [...TOY_NODES];
  if (existing >= 0) nodes[existing] = { ...(nodes[existing] as NodeDef), ...patch };
  else nodes.push({ chapter: 'A', kind: 'stranger', title: patch.id, requires: [], ...patch } as NodeDef);
  return nodes;
};

describe('buildGraph validation', () => {
  it('accepts the toy route and orders it topologically, keeping authored order on ties', () => {
    const g = toyGraph();
    expect(g.order[0]).toBe('a.m1');
    for (const id of g.order) {
      for (const r of g.nodes.get(id)?.requires ?? []) {
        expect(g.position.get(r)).toBeLessThan(g.position.get(id) as number);
      }
    }
    expect(g.finale.get('A')).toBe('a.m3');
    expect(g.pointOfNoReturn.get('A')).toBe('a.m3');
    expect(g.mainNumber.get('a.choice')).toBe(2);
  });

  it('rejects cycles', () => {
    const nodes = withNode({ id: 'a.m1', requires: ['a.m3'] });
    expect(() => buildGraph(TOY_CHAPTERS, nodes)).toThrow(/Cycle detected/);
  });

  it('rejects unknown prerequisites, self-dependency and duplicate ids', () => {
    expect(issuesOf(TOY_CHAPTERS, withNode({ id: 'x', requires: ['nope'] }))).toContain(
      'Node "x" requires unknown node "nope"',
    );
    expect(issuesOf(TOY_CHAPTERS, withNode({ id: 'x', requires: ['x'] }))).toContain('Node "x" requires itself');
    expect(issuesOf(TOY_CHAPTERS, [...TOY_NODES, TOY_NODES[0] as NodeDef])).toContain('Duplicate node id "a.m1"');
  });

  it('rejects dependencies on later chapters and nodes not gated behind the previous finale', () => {
    const issues = issuesOf(TOY_CHAPTERS, withNode({ id: 'b.loose', chapter: 'B', requires: ['a.m1'] }));
    expect(issues).toContain('Node "b.loose" is not gated behind the "A" finale');
    const later = issuesOf(TOY_CHAPTERS, withNode({ id: 'a.cheat', requires: ['a.m3', 'c.m1'] }));
    expect(later).toContain('Node "a.cheat" requires "c.m1" from a later chapter');
  });

  it('rejects impossible missables and non-story deadlines', () => {
    const impossible = withNode({ id: 'a.late', missable: { before: 'a.m2', note: '' } });
    expect(issuesOf(TOY_CHAPTERS, impossible)).toContain(
      'Node "a.late" can never be done: its deadline "a.m2" comes first',
    );
    const sideDeadline = withNode({ id: 'a.late', missable: { before: 'a.side', note: '' } });
    expect(issuesOf(TOY_CHAPTERS, sideDeadline)).toContain('Node "a.late" deadline "a.side" must be a story mission');
  });

  it('rejects reminders that are not downstream of their decision', () => {
    const upstream = withNode({
      id: 'a.side',
      reminders: [{ decision: 'toy-choice', text: 'Too early' }],
    });
    expect(issuesOf(TOY_CHAPTERS, upstream)).toContain(
      'Node "a.side" reminder for "toy-choice" is not downstream of "a.choice"',
    );
    const badOption = withNode({ id: 'a.echo', reminders: [{ decision: 'toy-choice', options: ['up'], text: '' }] });
    expect(issuesOf(TOY_CHAPTERS, badOption)).toContain('Node "a.echo" reminder names unknown option "up" of "toy-choice"');
  });

  it('rejects a point of no return that is not one of the chapter’s story missions', () => {
    const chapters = TOY_CHAPTERS.map((c) => (c.id === 'A' ? { ...c, pointOfNoReturn: 'a.side' } : c));
    expect(issuesOf(chapters, TOY_NODES)).toContain(
      'Chapter "A" point of no return "a.side" is not one of its story missions',
    );
  });
});

describe('evaluate', () => {
  const g = toyGraph();

  it('starts with only the first chapter reached and the first mission available', () => {
    const p = evaluate(g, createEmptyState());
    expect([...p.reached]).toEqual(['A']);
    expect(p.current).toBe('A');
    expect(p.nextMain).toBe('a.m1');
    expect(p.status.get('a.side')).toBe('upcoming');
    expect(p.status.get('b.m1')).toBe('locked');
  });

  it('unlocks the next chapter when the finale is done', () => {
    const p = evaluate(g, done('a.m1', 'a.choice', 'a.m2', 'a.m3'));
    expect([...p.reached]).toEqual(['A', 'B']);
    expect(p.current).toBe('B');
    expect(p.status.get('a.miss')).toBe('missed');
    expect(p.status.get('c.m1')).toBe('locked');
  });

  it('treats a completed node in a later chapter as evidence the chapter was reached', () => {
    const p = evaluate(g, done('b.m1'));
    expect([...p.reached]).toEqual(['A', 'B']);
  });

  it('ignores ids the graph does not know without failing', () => {
    const p = evaluate(g, done('a.m1', 'retired.node'));
    expect(p.status.get('a.side')).toBe('available');
    expect(p.status.has('retired.node')).toBe(false);
  });

  it('reports the story as complete once the last finale is done', () => {
    const p = evaluate(g, done(...TOY_NODES.filter((n) => n.kind === 'main').map((n) => n.id)));
    expect(p.current).toBeNull();
    expect(p.nextMain).toBeNull();
  });
});

describe('createView', () => {
  const g = toyGraph();

  it('exposes only done, available and missed nodes from reached chapters', () => {
    const view = createView(g, done('a.m1'));
    expect(view.nodes.map((n) => n.id)).toEqual(['a.m1', 'a.side', 'a.value', 'a.miss', 'a.choice']);
    expect(view.chapters.map((c) => c.id)).toEqual(['A']);
    expect(view.lockedChapters).toBe(2);
    expect(view.chapters[0]?.upcomingCount).toBe(4);
  });

  it('counts every step and every done step, naming none beyond the view', () => {
    const view = createView(g, done('a.m1'));
    expect(view.totalSteps).toBe(g.order.length);
    expect(view.doneSteps).toBe(1);
    expect(createView(g, createEmptyState(1)).doneSteps).toBe(0);
  });

  it('counts unrevealed missables due in a chapter without naming them', () => {
    const view = createView(g, done('a.m1'));
    expect(view.chapters[0]?.hiddenMissables).toBe(1);
    expect(view.byId.has('a.late')).toBe(false);
  });

  it('shows a decision only once its mission is done', () => {
    expect(createView(g, done('a.m1')).byId.get('a.choice')?.decision).toBeNull();
    const after = createView(g, done('a.m1', 'a.choice')).byId.get('a.choice');
    expect(after?.decision?.prompt).toBe('Which road did you take?');
    expect(after?.decision?.recorded).toBeNull();
  });

  it('triggers downstream reminders from remembered decisions', () => {
    const left: CompanionState = { ...done('a.m1', 'a.choice'), decisions: { 'toy-choice': { option: 'left', at: 5 } } };
    const echo = createView(g, left).byId.get('a.echo');
    expect(echo?.reminders.map((r) => r.text)).toEqual(['You went left, so he is waiting for you.']);
    expect(echo?.unavailable).toBe(false);

    const right: CompanionState = { ...left, decisions: { 'toy-choice': { option: 'right', at: 6 } } };
    expect(createView(g, right).byId.get('a.echo')?.unavailable).toBe(true);
  });

  it('counts story missions left before a missable is lost, only within reached chapters', () => {
    const view = createView(g, done('a.m1'));
    expect(view.byId.get('a.miss')?.missable).toMatchObject({
      storyMissionsBeforeDeadline: 2,
      dueInChapter: 'A',
      deadline: null,
    });
    const chapterB = createView(g, done('a.m1', 'a.choice', 'a.m2', 'a.m3', 'b.m1'));
    expect(chapterB.byId.get('b.miss')?.missable).toMatchObject({
      storyMissionsBeforeDeadline: null,
      dueInChapter: null,
      deadline: null,
    });
  });

  it('returns frozen objects so the UI cannot mutate engine output', () => {
    const view = createView(g, done('a.m1'));
    expect(Object.isFrozen(view)).toBe(true);
    expect(Object.isFrozen(view.nodes[0])).toBe(true);
  });
});

describe('the real route', () => {
  it('builds, gates every chapter and has the expected shape', () => {
    expect(GRAPH.chapters.map((c) => c.id)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'e1', 'e2']);
    expect(GRAPH.nodes.size).toBe(215);
    expect(GRAPH.mainline).toHaveLength(112);
    expect(GRAPH.pointOfNoReturn.get('c6')).toBe('c6.our-best-selves');
    expect(GRAPH.finale.get('c6')).toBe('c6.red-dead-redemption');
  });

  it('keeps one frozen v1 alias for every non-wait entry of the v1 page, pointing at the same step', () => {
    const KIND: Record<string, string> = { M: 'main', S: 'stranger', R: 'robbery', B: 'bounty', G: 'grave', V: 'visit' };
    let checked = 0;
    for (const [chapter, text] of Object.entries(snapshot.chapters)) {
      text.split('|').forEach((entry, i) => {
        const legacyId = `${chapter}-${i}`;
        const nodeId = GRAPH.v1Aliases.get(legacyId);
        if (entry.startsWith('W:')) {
          expect(nodeId, legacyId).toBeUndefined();
          return;
        }
        const node = GRAPH.nodes.get(nodeId as string);
        expect(node?.title, legacyId).toBe(entry.slice(2));
        expect(node?.kind, legacyId).toBe(KIND[entry[0] as string]);
        expect(node?.chapter, legacyId).toBe(chapter);
        checked += 1;
      });
    }
    expect(checked).toBe(214);
    expect(GRAPH.v1Aliases.size).toBe(214);
  });
});
