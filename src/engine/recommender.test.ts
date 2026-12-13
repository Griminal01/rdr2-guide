import { describe, expect, it } from 'vitest';
import { createView } from './graph';
import { auditAll, auditChapter, preFinaleAudit, recommend, TIER_BASE, TIER_SPAN } from './recommender';
import { createEmptyState, recordDecision } from './state';
import type { CompanionState } from './types';
import { toyGraph } from './__fixtures__/toy-route';
import { GRAPH } from '../data';

const g = toyGraph();
const done = (...ids: string[]): CompanionState => ({
  ...createEmptyState(),
  completed: Object.fromEntries(ids.map((id) => [id, 1])),
});
const ranked = (state: CompanionState) => recommend(createView(g, state)).map((r) => [r.node.id, r.reason]);

describe('Recommended Next priority', () => {
  it('ranks missable > high-value > story > side when nothing else applies', () => {
    expect(ranked(done('a.m1'))).toEqual([
      ['a.miss', 'missable'],
      ['a.value', 'high-value'],
      ['a.choice', 'story'],
      ['a.side', 'side'],
    ]);
  });

  it('puts an unrecorded decision above the next story mission but below high-value work', () => {
    expect(ranked(done('a.m1', 'a.choice'))).toEqual([
      ['a.miss', 'missable'],
      ['a.value', 'high-value'],
      ['a.choice', 'decision'],
      ['a.m2', 'story'],
      ['a.side', 'side'],
      ['a.echo', 'side'],
    ]);
  });

  it('turns a remembered decision into a contextual reminder on the downstream step', () => {
    const state: CompanionState = {
      ...done('a.m1', 'a.choice'),
      decisions: { 'toy-choice': { option: 'left', at: 1 } },
    };
    const recs = recommend(createView(g, state));
    const echo = recs.find((r) => r.node.id === 'a.echo');
    expect(echo).toMatchObject({ reason: 'decision', detail: 'You went left, so he is waiting for you.' });
    expect(recs.map((r) => r.reason)).toEqual(['missable', 'high-value', 'decision', 'story', 'side']);
    expect(recs.some((r) => r.node.id === 'a.choice')).toBe(false);
  });

  it('drops a step that a recorded choice made unavailable', () => {
    const state: CompanionState = {
      ...done('a.m1', 'a.choice'),
      decisions: { 'toy-choice': { option: 'right', at: 1 } },
    };
    expect(recommend(createView(g, state)).some((r) => r.node.id === 'a.echo')).toBe(false);
  });

  it('escalates a missable as its deadline approaches', () => {
    const far = recommend(createView(g, done('a.m1'))).find((r) => r.node.id === 'a.miss');
    const near = recommend(createView(g, done('a.m1', 'a.choice', 'a.m2'))).find((r) => r.node.id === 'a.miss');
    expect(far?.detail).toBe('Missable: 2 more story missions before it is lost.');
    expect(near?.detail).toBe('Missable: do this before your next story mission.');
    expect(near?.score).toBeGreaterThan(far?.score as number);
  });

  it('never lets a tier bonus overtake the tier above', () => {
    for (const state of [done('a.m1'), done('a.m1', 'a.choice'), done('a.m1', 'a.choice', 'a.m2')]) {
      for (const r of recommend(createView(g, state))) {
        expect(r.score).toBeGreaterThanOrEqual(TIER_BASE[r.reason]);
        expect(r.score).toBeLessThan(TIER_BASE[r.reason] + TIER_SPAN);
      }
    }
  });

  it('treats a deadline in an unreached chapter as "later", not urgent', () => {
    const recs = recommend(createView(g, done('a.m1', 'a.choice', 'a.m2', 'a.m3', 'b.m1')));
    const slow = recs.find((r) => r.node.id === 'b.miss');
    expect(slow?.reason).toBe('side');
    expect(slow?.extras).toContain('Missable later in the story.');
  });

  it('never recommends missed steps and honours the limit', () => {
    const view = createView(g, done('a.m1', 'a.choice', 'a.m2', 'a.m3'));
    expect(view.byId.get('a.miss')?.status).toBe('missed');
    expect(recommend(view).some((r) => r.node.id === 'a.miss')).toBe(false);
    expect(recommend(view, { limit: 1 })).toHaveLength(1);
  });
});

describe('Pre-Finale Missables Audit', () => {
  it('stays quiet until the point of no return is the next story mission', () => {
    expect(preFinaleAudit(createView(g, done('a.m1')))).toBeNull();
    const audit = preFinaleAudit(createView(g, done('a.m1', 'a.choice', 'a.m2')));
    expect(audit?.phase).toBe('pre-finale');
    expect(audit?.outstanding.map((n) => n.id)).toEqual(['a.miss', 'a.late']);
    expect(audit?.unrecordedDecisions.map((n) => n.id)).toEqual(['a.choice']);
    expect(audit?.notes).toEqual(['Camp chores end with this chapter.']);
    expect(audit?.clear).toBe(false);
  });

  it('reports all clear once everything due is done and every choice recorded', () => {
    const state: CompanionState = {
      ...done('a.m1', 'a.choice', 'a.m2', 'a.miss', 'a.late'),
      decisions: { 'toy-choice': { option: 'left', at: 1 } },
    };
    const audit = preFinaleAudit(createView(g, state));
    expect(audit).toMatchObject({ phase: 'pre-finale', clear: true, outstanding: [], unrecordedDecisions: [] });
  });

  it('counts hidden missables without naming them', () => {
    const audit = auditChapter(createView(g, done('a.m1')), 'A');
    expect(audit?.hiddenMissables).toBe(1);
    expect(audit?.outstanding.map((n) => n.id)).toEqual(['a.miss']);
    expect(audit?.clear).toBe(false);
  });

  it('records what was missed once the chapter is over', () => {
    const view = createView(g, done('a.m1', 'a.choice', 'a.m2', 'a.m3'));
    const audit = auditChapter(view, 'A');
    expect(audit?.phase).toBe('complete');
    expect(audit?.missed.map((n) => n.id)).toEqual(['a.miss', 'a.late']);
    expect(auditAll(view).map((a) => a.chapter)).toEqual(['B', 'A']);
  });

  it('refuses to audit a locked chapter', () => {
    expect(auditChapter(createView(g, done('a.m1')), 'C')).toBeNull();
  });
});

describe('real route rules', () => {
  /** Everything up to (not including) a given story mission done. */
  const stateBefore = (mainId: string, except: readonly string[] = []): CompanionState => {
    const cut = GRAPH.position.get(mainId) as number;
    const completed: Record<string, number> = {};
    for (const id of GRAPH.order.slice(0, cut)) {
      if (!GRAPH.nodes.get(id)?.missable && !except.includes(id)) completed[id] = 1;
    }
    return { ...createEmptyState(), completed };
  };

  it('fires the Chapter VI audit before Our Best Selves, not before the finale', () => {
    const view = createView(GRAPH, stateBefore('c6.our-best-selves'));
    const audit = preFinaleAudit(view);
    expect(audit?.chapter).toBe('c6');
    expect(audit?.pointOfNoReturn?.id).toBe('c6.our-best-selves');
    expect(audit?.outstanding.map((n) => n.id)).toEqual([
      'c4.fundraiser',
      'c4.the-mercies-of-knowledge-1',
      'c6.the-widow-of-willards-rest-1',
    ]);
    // Later parts of those chains are counted, never named.
    expect(audit?.hiddenMissables).toBe(5);
    expect(audit?.missed.map((n) => n.id)).toEqual([]);
    expect(recommend(view)[0]).toMatchObject({
      reason: 'missable',
      detail: 'Missable: do this before your next story mission.',
    });
  });

  it('fires the Chapter II audit before The Sheep and the Goats', () => {
    const audit = preFinaleAudit(createView(GRAPH, stateBefore('c2.the-sheep-and-the-goats')));
    expect(audit?.chapter).toBe('c2');
    expect(audit?.notes.length).toBeGreaterThan(0);
  });

  it('remembers the Anthony Foreman choice and acts on it in the Epilogue', () => {
    const atBounty = stateBefore('e2.a-quick-favor-for-an-old-friend', ['e2.anthony-foreman']);
    const view = createView(GRAPH, atBounty);
    expect(recommend(view).find((r) => r.node.id === 'c4.no-no-and-thrice-no')?.reason).toBe('decision');

    const killed = recordDecision(view, atBounty, 'anthony-foreman', 'killed', 2);
    const killedView = createView(GRAPH, killed);
    expect(killedView.byId.get('e2.anthony-foreman')?.unavailable).toBe(true);
    expect(recommend(killedView).some((r) => r.node.id === 'e2.anthony-foreman')).toBe(false);

    const spared = recordDecision(view, atBounty, 'anthony-foreman', 'spared', 2);
    const rec = recommend(createView(GRAPH, spared)).find((r) => r.node.id === 'e2.anthony-foreman');
    expect(rec).toMatchObject({ reason: 'decision', detail: 'You spared him in Chapter IV, so this bounty is live.' });
  });

  it('flags the fast-travel upgrade as a high-value interlude in Chapter II', () => {
    const view = createView(GRAPH, stateBefore('c2.money-lending-and-other-sins-iii', ['c2.camp-fast-travel']));
    expect(recommend(view).find((r) => r.node.id === 'c2.camp-fast-travel')?.reason).toBe('high-value');
  });

  it('tells the player a collection step is done once the collector is met', () => {
    const view = createView(GRAPH, stateBefore('c2.polite-society-valentine', ['c2.smoking-and-other-hobbies']));
    const rec = recommend(view).find((r) => r.node.id === 'c2.smoking-and-other-hobbies');
    expect(rec?.reason).toBe('side');
    expect(rec?.detail).toMatch(/^Tick it once you’ve met him\./);
  });
});
