import { describe, expect, it } from 'vitest';
import { GRAPH } from '.';
import { seriesKey } from './compile';
import { SECTIONS } from './completion';

/**
 * A step marked as only starting a collection must really be closed later:
 * it is a stranger step whose chain has a "(finish)" step further on, and its
 * note says when to tick it.
 */
describe('collection starts', () => {
  const starts = [...GRAPH.nodes.values()].filter((n) => n.collection);

  it('covers the long collections', () => {
    expect(starts.map((n) => n.id).sort()).toEqual([
      'c2.a-test-of-faith',
      'c2.geology-for-beginners',
      'c2.smoking-and-other-hobbies',
      'c3.a-fisher-of-fish',
      'c4.duchesses-and-other-animals',
    ]);
  });

  it.each(starts.map((n) => [n.id, n] as const))('%s is finished by a later step', (_id, node) => {
    expect(node.kind).toBe('stranger');
    const finish = [...GRAPH.nodes.values()].find(
      (n) => n.kind === 'stranger' && seriesKey(n.title) === seriesKey(node.title) && /\(finish\)$/.test(n.title),
    );
    expect(finish, 'a "(finish)" step in the same chain').toBeDefined();
    expect(GRAPH.position.get(finish?.id ?? '') ?? -1).toBeGreaterThan(GRAPH.position.get(node.id) ?? Infinity);
    expect(node.collection).toMatch(/^Tick it once you’ve met (him|her)\./);
  });

  it('links each collection checklist to the step that starts it', () => {
    const linked = SECTIONS.filter((s) => s.startedBy);
    expect(linked.map((s) => s.id).sort()).toEqual(['cigarette-cards', 'dinosaur-bones', 'legendary-fish', 'rock-carvings']);
    for (const s of linked) expect(GRAPH.nodes.get(s.startedBy as string)?.collection, s.id).toBeTruthy();
  });
});
