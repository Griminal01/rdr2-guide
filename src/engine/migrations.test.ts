import { describe, expect, it } from 'vitest';
import {
  detectSchema,
  LEGACY_COUNTER_KEYS,
  migrate,
  MigrationError,
  serialiseBackup,
  unwrapBackup,
} from './migrations';
import { createView } from './graph';
import { createEmptyState, mergeStates } from './state';
import type { CompanionState } from './types';
import { GRAPH, migrationContext } from '../data';
import snapshot from './__fixtures__/v1-route-snapshot.json';
import {
  SAME_PLAYTHROUGH_NODE_IDS,
  V1_BACKUP,
  V1_PAGE_DEFAULT,
  V2_BACKUP,
  V3_BACKUP,
  V4_BACKUP,
} from './__fixtures__/legacy-backups';

const NOW = Date.UTC(2026, 11, 12, 18, 0, 0);
const ctx = migrationContext(NOW);

function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/** The fixtures' shared playthrough, however it arrived. */
const expectSamePlaythrough = (state: CompanionState) => {
  expect(Object.keys(state.completed).sort()).toEqual(SAME_PLAYTHROUGH_NODE_IDS);
  expect(state.counters).toEqual({ 'cigarette-cards': 12, 'dinosaur-bones': 3 });
  expect(state.prefs.revealMissionNames).toBe(true);
};

describe('detection and unwrapping', () => {
  it('recognises every schema by its marker', () => {
    expect(detectSchema(V1_BACKUP)).toBe(1);
    expect(detectSchema(V2_BACKUP)).toBe(2);
    expect(detectSchema(V3_BACKUP)).toBe(3);
    expect(detectSchema(V4_BACKUP)).toBe(4);
    expect(detectSchema(createEmptyState())).toBe(5);
    expect(detectSchema({ hello: 'world' })).toBeNull();
  });

  it('recognises unmarked legacy payloads by shape', () => {
    expect(detectSchema({ done: { 'c1-0': 1 } })).toBe(1);
    expect(detectSchema({ completed: ['c1-0'] })).toBe(2);
    expect(detectSchema({ progress: {} })).toBe(3);
    expect(detectSchema({ completed: {}, prefs: {} })).toBe(4);
    expect(detectSchema({ completed: {}, prefs: {}, checks: {} })).toBe(5);
  });

  it('unwraps export wrappers and double-encoded localStorage strings', () => {
    const doubleEncoded = JSON.stringify(JSON.stringify(V1_BACKUP));
    expect(unwrapBackup(doubleEncoded)).toEqual(V1_BACKUP);
    expect(unwrapBackup({ rdr2_companion_state: JSON.stringify(V2_BACKUP) })).toEqual(V2_BACKUP);
    expect(unwrapBackup({ exportedAt: 'x', state: V3_BACKUP })).toEqual(V3_BACKUP);
  });

  it('rejects junk and backups from a newer app', () => {
    expect(() => migrate('not json', ctx)).toThrow(MigrationError);
    expect(() => migrate({ hello: 'world' }, ctx)).toThrow(/does not look like/);
    expect(() => migrate({ schema: 9, completed: {} }, ctx)).toThrow(/newer version/);
  });
});

describe('v1 migration fidelity', () => {
  it('maps every positional id the v1 page could tick to the same step', () => {
    const everything = Object.fromEntries(
      Object.entries(snapshot.chapters).flatMap(([ch, text]) =>
        text
          .split('|')
          .map((entry, i) => [entry, `${ch}-${i}`] as const)
          .filter(([entry]) => !entry.startsWith('W:'))
          .map(([, id]) => [id, 1]),
      ),
    );
    const { state, report } = migrate({ v: 1, ts: 5, done: everything, names: false, n: {} }, ctx);
    expect(report.steps).toEqual(['v1→v2', 'v2→v3', 'v3→v4', 'v4→v5']);
    expect(report.unmapped).toEqual([]);
    expect(Object.keys(state.completed)).toHaveLength(214);
    for (const [legacyId, nodeId] of GRAPH.v1Aliases) {
      expect(state.completed[nodeId], legacyId).toBe(0);
    }
  });

  it('restores the v1 page’s own default save to “Chapter I done, Chapter II next”', () => {
    const { state } = migrate(V1_PAGE_DEFAULT, ctx);
    const view = createView(GRAPH, state);
    expect(view.current).toBe('c2');
    expect(view.nextMain).toBe('c2.who-is-not-without-sin');
    expect(view.chapters.find((c) => c.id === 'c1')?.complete).toBe(true);
  });

  it('carries names preference and collectibles across with their new keys', () => {
    const { state } = migrate(V1_BACKUP, ctx);
    expect(state.prefs.revealMissionNames).toBe(true);
    expect(state.counters).toEqual({ 'cigarette-cards': 12, 'dinosaur-bones': 3 });
    expect(Object.keys(LEGACY_COUNTER_KEYS)).toEqual(['cards', 'bones', 'carvings', 'dream', 'legend', 'fish', 'chal']);
  });

  it('never mutates its input', () => {
    const input = deepFreeze(structuredClone(V1_BACKUP));
    const before = JSON.stringify(input);
    expect(() => migrate(input, ctx)).not.toThrow();
    expect(JSON.stringify(input)).toBe(before);
  });

  it('archives the original payload verbatim for later re-mapping', () => {
    const { state } = migrate(V1_BACKUP, ctx);
    expect(state.legacy).toHaveLength(1);
    expect(state.legacy[0]).toMatchObject({ fromSchema: 1, importedAt: NOW, sourceSavedAt: V1_BACKUP.ts });
    expect(state.legacy[0]?.raw).toEqual(V1_BACKUP);
    expect(state.legacy[0]?.raw).not.toBe(V1_BACKUP);
  });

  it('keeps anything it cannot map, and says so, instead of dropping it', () => {
    const odd = {
      ...V1_BACKUP,
      done: { ...V1_BACKUP.done, 'c1-5': 1, 'c9-1': 1, 'c2-0': 0 },
      n: { ...V1_BACKUP.n, mystery: 'lots' },
      theme: 'dark',
    };
    const { state, report } = migrate(odd, ctx);
    expect(report.unmapped).toEqual(expect.arrayContaining(['field:theme', 'c1-5', 'c9-1', 'counter:mystery']));
    expect(state.legacy[0]?.unmapped).toEqual(report.unmapped);
    expect(state.legacy[0]?.raw).toEqual(odd);
    // An explicit "not done" (0) is respected, not reported.
    expect(state.completed['c2.who-is-not-without-sin']).toBeUndefined();
    expect(report.unmapped).not.toContain('c2-0');
  });

  it('cannot be used to pollute prototypes', () => {
    const hostile = JSON.parse('{"v":1,"done":{"__proto__":1,"constructor":1,"c1-0":1},"n":{"__proto__":5}}');
    const { state, report } = migrate(hostile, ctx);
    expect(Object.keys(state.completed)).toEqual(['c1.outlaws-from-the-west']);
    expect(report.unmapped).toEqual(expect.arrayContaining(['done:__proto__', 'done:constructor', 'counter:__proto__']));
    expect(({} as Record<string, unknown>)['c1-0']).toBeUndefined();
  });
});

describe('v2 and v3 migration fidelity', () => {

  it('migrates the same playthrough identically from v1, v2 and v3', () => {
    const v1 = migrate(V1_BACKUP, ctx);
    const v2 = migrate(V2_BACKUP, ctx);
    const v3 = migrate(V3_BACKUP, ctx);
    expectSamePlaythrough(v1.state);
    expectSamePlaythrough(v2.state);
    expectSamePlaythrough(v3.state);
    expect(v2.report.steps).toEqual(['v2→v3', 'v3→v4', 'v4→v5']);
    expect(v3.report.steps).toEqual(['v3→v4', 'v4→v5']);
  });

  it('turns ISO and epoch timestamps into epoch milliseconds', () => {
    expect(migrate(V2_BACKUP, ctx).state.updatedAt).toBe(Date.parse(V2_BACKUP.savedAt));
    const v3 = migrate(V3_BACKUP, ctx).state;
    expect(v3.updatedAt).toBe(V3_BACKUP.savedAt);
    expect(v3.completed['c1.eastward-bound']).toBe(1765540000000);
  });

  it('remembers v3 choices in both shapes, keeping unknown ones', () => {
    const { state, report } = migrate(
      {
        ...V3_BACKUP,
        choices: {
          'anthony-foreman': 'spared',
          'final-choice': { option: 'help', at: 1765540900000 },
          'retired-choice': 'yes',
          broken: { nope: true },
        },
      },
      ctx,
    );
    expect(state.decisions['anthony-foreman']).toEqual({ option: 'spared', at: 0 });
    expect(state.decisions['final-choice']).toEqual({ option: 'help', at: 1765540900000 });
    expect(state.decisions['retired-choice']).toEqual({ option: 'yes', at: 0 });
    expect(report.warnings).toContain('Kept choice "retired-choice", which is not on the current route.');
    expect(report.unmapped).toContain('choice:broken');
  });

  it('keeps v3 progress for steps no longer on the route', () => {
    const { state, report } = migrate(
      { ...V3_BACKUP, progress: { ...V3_BACKUP.progress, 'c9.removed-step': { done: true, at: 1 } } },
      ctx,
    );
    expect(state.completed['c9.removed-step']).toBe(1);
    expect(report.warnings).toContain('Kept "c9.removed-step", which is not on the current route.');
  });
});

describe('v4 migration fidelity', () => {
  it('keeps every v4 field and starts the new ones empty', () => {
    const { state, report } = migrate(V4_BACKUP, ctx);
    expect(report.fromSchema).toBe(4);
    expect(report.steps).toEqual(['v4→v5']);
    expect(report.unmapped).toEqual([]);
    expectSamePlaythrough(state);
    expect(state.schema).toBe(5);
    expect(state.updatedAt).toBe(V4_BACKUP.updatedAt);
    expect(state.completed).toEqual(V4_BACKUP.completed);
    expect(state.decisions).toEqual(V4_BACKUP.decisions);
    expect(state.checks).toEqual({});
    expect(state.unlocked).toEqual({});
  });

  it('keeps earlier import history and archives the v4 payload verbatim after it', () => {
    const { state } = migrate(V4_BACKUP, ctx);
    expect(state.legacy).toHaveLength(2);
    expect(state.legacy[0]).toEqual(V4_BACKUP.legacy[0]);
    expect(state.legacy[1]).toMatchObject({ fromSchema: 4, importedAt: NOW, sourceSavedAt: V4_BACKUP.updatedAt, unmapped: [] });
    expect(state.legacy[1]?.raw).toEqual(V4_BACKUP);
  });

  it('never mutates the v4 input', () => {
    const frozen = deepFreeze(structuredClone(V4_BACKUP));
    expect(() => migrate(frozen, ctx)).not.toThrow();
    expect(frozen).toEqual(V4_BACKUP);
  });

  it('migrates a v1 playthrough the same whether it went through v4 or not', () => {
    const direct = migrate(V1_BACKUP, ctx).state;
    const viaV4 = migrate({ ...direct, schema: 4, checks: undefined, unlocked: undefined }, ctx).state;
    expect(viaV4.completed).toEqual(direct.completed);
    expect(viaV4.counters).toEqual(direct.counters);
    expect(viaV4.prefs).toEqual(direct.prefs);
  });
});

describe('current schema', () => {
  it('reads ticked items and opened gates, skipping unsafe keys', () => {
    const json = JSON.stringify({ ...createEmptyState(1), checks: { 'legendary-fish.x': 5 }, unlocked: { c3: 7 } });
    const hostile = json.replace('"checks":{', '"checks":{"__proto__":1,');
    const { state, report } = migrate(hostile, ctx);
    expect(report.unmapped).toEqual(['check:__proto__']);
    expect(state.checks).toEqual({ 'legendary-fish.x': 5 });
    expect(state.unlocked).toEqual({ c3: 7 });
    expect(report.steps).toEqual([]);
  });

  it('round-trips an export without loss', () => {
    const { state } = migrate(V3_BACKUP, ctx);
    const again = migrate(serialiseBackup(state, NOW), ctx);
    expect(again.state).toEqual(state);
    expect(again.report.steps).toEqual([]);
  });

  it('is idempotent: migrating a migrated state changes nothing', () => {
    const once = migrate(V1_BACKUP, ctx).state;
    expect(migrate(once, ctx).state).toEqual(once);
  });
});

describe('non-destructive merge', () => {
  it('unions progress, keeps the higher counter and the device’s own preferences', () => {
    const base: CompanionState = {
      ...createEmptyState(1),
      completed: { 'c1.outlaws-from-the-west': 100, 'c2.who-is-not-without-sin': 0 },
      counters: { 'cigarette-cards': 20, 'dinosaur-bones': 1 },
      prefs: { revealMissionNames: false },
    };
    const incoming = migrate(V1_BACKUP, ctx).state;
    const { state, report } = mergeStates(base, incoming, NOW);
    expect(Object.keys(state.completed).sort()).toEqual(SAME_PLAYTHROUGH_NODE_IDS);
    expect(state.completed['c1.outlaws-from-the-west']).toBe(100);
    expect(state.counters).toEqual({ 'cigarette-cards': 20, 'dinosaur-bones': 3 });
    expect(state.prefs.revealMissionNames).toBe(false);
    expect(state.legacy).toHaveLength(1);
    expect(report).toMatchObject({ addedCompletions: 9, raisedCounters: ['dinosaur-bones'] });
  });

  it('keeps the more recent of two conflicting choices and reports the other', () => {
    const base: CompanionState = { ...createEmptyState(), decisions: { 'anthony-foreman': { option: 'killed', at: 10 } } };
    const incoming: CompanionState = {
      ...createEmptyState(),
      decisions: { 'anthony-foreman': { option: 'spared', at: 20 }, 'final-choice': { option: 'help', at: 5 } },
    };
    const { state, report } = mergeStates(base, incoming, NOW);
    expect(state.decisions['anthony-foreman']?.option).toBe('spared');
    expect(report.addedDecisions).toBe(1);
    expect(report.decisionConflicts).toEqual([
      { decision: 'anthony-foreman', kept: { option: 'spared', at: 20 }, setAside: { option: 'killed', at: 10 } },
    ]);
  });
});
