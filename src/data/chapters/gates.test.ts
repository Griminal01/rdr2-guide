import { describe, expect, it } from 'vitest';
import { GRAPH } from '..';
import {
  DEFAULT_OPEN,
  GUIDE_CHAPTERS,
  GateClosedError,
  gateLabel,
  isChapterOpen,
  isGuideOpen,
  lastOpenedGate,
  loadGuide,
  nextGate,
  openGuides,
} from '.';

const ALL_OPEN = Object.fromEntries(GUIDE_CHAPTERS.map((id) => [id, 1]));

describe('spoiler gates', () => {
  it('opens Chapter II by default and nothing after it', () => {
    expect(DEFAULT_OPEN).toEqual(['c2']);
    expect(openGuides({})).toEqual(['c2']);
    expect(nextGate({})).toBe('c3');
    expect(lastOpenedGate({})).toBeNull();
  });

  it('counts a gate only when every gate before it is open', () => {
    expect(openGuides({ c4: 1 })).toEqual(['c2']);
    expect(isGuideOpen({ c4: 1 }, 'c4')).toBe(false);
    expect(openGuides({ c3: 1, c4: 1, e1: 1 })).toEqual(['c2', 'c3', 'c4']);
    expect(nextGate({ c3: 1, c4: 1, e1: 1 })).toBe('c5');
    expect(lastOpenedGate({ c3: 1, c4: 1, e1: 1 })).toBe('c4');
    expect(openGuides(ALL_OPEN)).toEqual([...GUIDE_CHAPTERS]);
    expect(nextGate(ALL_OPEN)).toBeNull();
    expect(lastOpenedGate(ALL_OPEN)).toBe('e2');
  });

  it('ignores inherited keys in saved gates', () => {
    const hostile = JSON.parse('{"__proto__":{"c3":1}}') as Record<string, number>;
    expect(openGuides(hostile)).toEqual(['c2']);
  });

  it('treats Chapter I as always open for reference items', () => {
    expect(isChapterOpen({}, 'c1')).toBe(true);
    expect(isChapterOpen({}, 'c2')).toBe(true);
    expect(isChapterOpen({}, 'c3')).toBe(false);
    expect(isChapterOpen({ c3: 1 }, 'c3')).toBe(true);
  });

  it('never names a part that is neither open nor reached', () => {
    for (const id of GUIDE_CHAPTERS) expect(gateLabel(id, false)).toBe('Next part');
    for (const id of GUIDE_CHAPTERS) {
      expect(gateLabel(id, true)).toBe(GRAPH.chapters.find((c) => c.id === id)?.title);
    }
  });

  it('refuses to load a guide behind a closed gate', async () => {
    await expect(loadGuide('c3', {})).rejects.toBeInstanceOf(GateClosedError);
    await expect(loadGuide('e1', { c3: 1, c4: 1 })).rejects.toBeInstanceOf(GateClosedError);
    await expect(loadGuide('c4', { c4: 1 })).rejects.toBeInstanceOf(GateClosedError);
  });

  it.each(GUIDE_CHAPTERS)('loads the %s guide once open, with titles taken from the route', async (id) => {
    const guide = await loadGuide(id, ALL_OPEN);
    expect(guide.chapter).toBe(id);
    expect(guide.title).toBe(gateLabel(id, true));
    for (const entry of guide.order) {
      if (entry.type !== 'step') continue;
      expect(entry.title).toBe(GRAPH.nodes.get(entry.node)?.title);
      expect(entry.kind).toBe(GRAPH.nodes.get(entry.node)?.kind);
    }
    for (const [choiceId, site] of guide.choices) {
      expect(site.engine).toBe(GRAPH.decisions.has(choiceId));
    }
  });
});
