import { describe, expect, it } from 'vitest';
import {
  corruptArchiveKey,
  exportBackup,
  importBackup,
  legacyArchiveKey,
  loadState,
  PREVIOUS_KEY,
  previewImport,
  STORAGE_KEY,
  undoImport,
  type KeyValueStore,
} from './storage';
import { createView } from './graph';
import { createEmptyState, setNodeDone } from './state';
import { GRAPH, migrationContext } from '../data';
import { V1_BACKUP, V2_BACKUP, V3_BACKUP, V4_BACKUP } from './__fixtures__/legacy-backups';

const NOW = Date.UTC(2026, 11, 12, 18, 0, 0);
const ctx = migrationContext(NOW);

class MemoryStore implements KeyValueStore {
  readonly data = new Map<string, string>();
  quota = Infinity;
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    const used = [...this.data.entries()].reduce((n, [k, v]) => (k === key ? n : n + v.length), 0);
    if (used + value.length > this.quota) throw new Error('QuotaExceededError');
    this.data.set(key, value);
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

describe('loadState', () => {
  it('starts fresh when nothing is stored', () => {
    const result = loadState(new MemoryStore(), ctx);
    expect(result.source).toBe('fresh');
    expect(result.state.completed).toEqual({});
  });

  it.each([
    ['v1', V1_BACKUP, 1],
    ['v2', V2_BACKUP, 2],
    ['v3', V3_BACKUP, 3],
    ['v4', V4_BACKUP, 4],
  ] as const)('upgrades a %s value in place after archiving it verbatim', (_label, backup, schema) => {
    const store = new MemoryStore();
    const raw = JSON.stringify(backup);
    store.setItem(STORAGE_KEY, raw);
    const result = loadState(store, ctx);
    expect(result.source).toBe('migrated');
    expect(store.getItem(legacyArchiveKey(schema))).toBe(raw);
    expect(JSON.parse(store.getItem(STORAGE_KEY) as string)).toEqual(result.state);
    expect(Object.keys(result.state.completed)).toHaveLength(11);
  });

  it('never overwrites an existing archive with a later one', () => {
    const store = new MemoryStore();
    store.setItem(legacyArchiveKey(1), 'the first one');
    store.setItem(STORAGE_KEY, JSON.stringify(V1_BACKUP));
    loadState(store, ctx);
    expect(store.getItem(legacyArchiveKey(1))).toBe('the first one');
  });

  it('reads the v1 page’s own key without touching it', () => {
    const store = new MemoryStore();
    const raw = JSON.stringify(V1_BACKUP);
    store.setItem('rdr2-route-v1', raw);
    const result = loadState(store, ctx);
    expect(result.source).toBe('migrated');
    expect(store.getItem('rdr2-route-v1')).toBe(raw);
    expect(store.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('loads a current state as stored', () => {
    const store = new MemoryStore();
    const state = { ...createEmptyState(5), completed: { 'c1.outlaws-from-the-west': 7 } };
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    expect(loadState(store, ctx)).toMatchObject({ source: 'stored', state });
  });

  it('keeps an unreadable value under its own key before starting fresh', () => {
    const store = new MemoryStore();
    store.setItem(STORAGE_KEY, '{definitely not json');
    const result = loadState(store, ctx);
    expect(result.source).toBe('recovered');
    expect(result.error).toBeTruthy();
    expect(store.getItem(corruptArchiveKey(NOW))).toBe('{definitely not json');
  });

  it('leaves a legacy save untouched when there is no room to archive it', () => {
    const store = new MemoryStore();
    const raw = JSON.stringify(V1_BACKUP);
    store.setItem(STORAGE_KEY, raw);
    store.quota = raw.length + 10;
    const result = loadState(store, ctx);
    expect(result.source).toBe('migrated');
    expect(result.error).toMatch(/left untouched/);
    expect(store.getItem(STORAGE_KEY)).toBe(raw);
    expect(Object.keys(result.state.completed)).toHaveLength(11);
  });
});

describe('importBackup and undoImport', () => {
  it('merges a backup, snapshots what was there, and can undo', () => {
    const store = new MemoryStore();
    const view = createView(GRAPH, createEmptyState());
    const mine = setNodeDone(view, createEmptyState(), 'c1.outlaws-from-the-west', true, 42);

    const result = importBackup(store, mine, JSON.stringify(V2_BACKUP), ctx);
    expect(result.migration.fromSchema).toBe(2);
    expect(result.merge.addedCompletions).toBe(10);
    expect(result.state.completed['c1.outlaws-from-the-west']).toBe(42);
    expect(JSON.parse(store.getItem(PREVIOUS_KEY) as string)).toEqual(mine);

    const restored = undoImport(store, ctx);
    expect(restored).toEqual(mine);
    expect(store.getItem(PREVIOUS_KEY)).toBeNull();
    expect(undoImport(store, ctx)).toBeNull();
  });

  it('round-trips through its own export file', () => {
    const store = new MemoryStore();
    const state = { ...createEmptyState(1), completed: { 'c1.outlaws-from-the-west': 3 } };
    const file = exportBackup(state, NOW);
    expect(file.filename).toBe('rdr2-companion-backup-2026-12-12.json');
    const result = importBackup(store, createEmptyState(1), file.text, ctx);
    expect(result.state.completed).toEqual(state.completed);
  });

  it('previews an import without writing anything, and agrees with the real import', () => {
    const store = new MemoryStore();
    const view = createView(GRAPH, createEmptyState());
    const mine = setNodeDone(view, createEmptyState(), 'c1.outlaws-from-the-west', true, 42);
    const text = JSON.stringify(V3_BACKUP);

    const preview = previewImport(mine, text, ctx);
    expect(store.data.size).toBe(0);
    expect(preview.migration.fromSchema).toBe(3);
    expect(Object.keys(preview.incoming.completed)).toHaveLength(Object.keys(V3_BACKUP.progress).length);

    const real = importBackup(store, mine, text, ctx);
    expect(preview.merge).toEqual(real.merge);
    expect(preview.state).toEqual(real.state);
  });

  it('refuses to preview something that is not a backup', () => {
    expect(() => previewImport(createEmptyState(), 'not json', ctx)).toThrow();
  });

  it('refuses oversized input before parsing it', () => {
    expect(() => importBackup(new MemoryStore(), createEmptyState(), 'x'.repeat(6 * 1024 * 1024), ctx)).toThrow(
      /too large/,
    );
  });
});
