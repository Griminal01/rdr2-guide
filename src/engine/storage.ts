/**
 * Persistence for `rdr2_companion_state`. Never overwrites anything it cannot
 * give back:
 *  - a legacy value found under the key is archived verbatim before upgrade;
 *  - an unreadable value is archived verbatim before starting fresh;
 *  - the current state is snapshotted before every import, so it can be undone.
 * Takes any Storage-like object, so tests run without a browser.
 */
import type { CompanionState } from './types';
import { STATE_SCHEMA } from './types';
import { createEmptyState, mergeStates, type MergeReport } from './state';
import {
  detectSchema,
  migrate,
  MigrationError,
  serialiseBackup,
  STORAGE_KEY,
  unwrapBackup,
  type MigrationContext,
  type MigrationReport,
} from './migrations';

export { STORAGE_KEY };

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Snapshot of the state as it was before the most recent import. */
export const PREVIOUS_KEY = `${STORAGE_KEY}.previous`;
/** Where the v1 page kept its progress (only readable on the same origin). */
export const LEGACY_KEYS: readonly string[] = ['rdr2-route-v1'];
export const legacyArchiveKey = (schema: number): string => `${STORAGE_KEY}.legacy-v${schema}`;
export const corruptArchiveKey = (now: number): string => `${STORAGE_KEY}.unreadable-${now}`;

/** Refuse absurdly large pastes before parsing them. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export type LoadSource = 'fresh' | 'stored' | 'migrated' | 'recovered';

export interface LoadResult {
  readonly state: CompanionState;
  readonly source: LoadSource;
  readonly report?: MigrationReport;
  readonly error?: string;
}

export function saveState(store: KeyValueStore, state: CompanionState): { ok: true } | { ok: false; error: string } {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function archiveOnce(store: KeyValueStore, key: string, value: string): void {
  if (store.getItem(key) === null) store.setItem(key, value);
}

export function loadState(store: KeyValueStore, ctx: MigrationContext): LoadResult {
  let key = STORAGE_KEY;
  let raw = store.getItem(STORAGE_KEY);
  if (raw === null) {
    for (const legacy of LEGACY_KEYS) {
      raw = store.getItem(legacy);
      if (raw !== null) {
        key = legacy;
        break;
      }
    }
  }
  if (raw === null) return { state: createEmptyState(ctx.now), source: 'fresh' };

  let schema: ReturnType<typeof detectSchema>;
  let migrated: { state: CompanionState; report: MigrationReport };
  try {
    schema = detectSchema(unwrapBackup(raw));
    migrated = migrate(raw, ctx);
  } catch (e) {
    return recoverFromUnreadable(store, raw, ctx, e);
  }
  const { state, report } = migrated;
  if (schema === STATE_SCHEMA && key === STORAGE_KEY) return { state, source: 'stored', report };

  // Upgrading: keep the original before anything is written over it. A value
  // found under a legacy key stays where it is, so it needs no copy.
  if (key === STORAGE_KEY) {
    try {
      archiveOnce(store, legacyArchiveKey(schema ?? 0), raw);
    } catch {
      return {
        state,
        source: 'migrated',
        report,
        error: 'Upgraded for this visit only: there was no room to keep a copy of the old save, so it was left untouched.',
      };
    }
  }
  return persistMigrated(store, state, report);
}

function recoverFromUnreadable(store: KeyValueStore, raw: string, ctx: MigrationContext, e: unknown): LoadResult {
  const error = e instanceof MigrationError ? e.message : `Could not read saved progress: ${String(e)}`;
  const state = createEmptyState(ctx.now);
  try {
    store.setItem(corruptArchiveKey(ctx.now), raw);
  } catch {
    // No room for a copy: leave the original under its key and do not save
    // over it. The fresh state lives in memory until the player changes it.
    return { state, source: 'recovered', error };
  }
  saveState(store, state);
  return { state, source: 'recovered', error };
}

function persistMigrated(store: KeyValueStore, state: CompanionState, report: MigrationReport): LoadResult {
  saveState(store, state);
  return { state, source: 'migrated', report };
}

export interface ImportResult {
  readonly state: CompanionState;
  readonly migration: MigrationReport;
  readonly merge: MergeReport;
}

/** What an import would do, worked out without writing anything. */
export interface ImportPreview extends ImportResult {
  /** The backup on its own, upgraded to the current schema. */
  readonly incoming: CompanionState;
}

/**
 * Reads a backup (any supported schema) and works out the merge, touching no
 * storage at all, so the player can see the difference before committing.
 * Throws `MigrationError` for anything that is not a backup.
 */
export function previewImport(current: CompanionState, text: string, ctx: MigrationContext): ImportPreview {
  if (text.length > MAX_BACKUP_BYTES) throw new MigrationError('That file is too large to be a backup.');
  const { state: incoming, report: migration } = migrate(text, ctx);
  const { state, report: merge } = mergeStates(current, incoming, ctx.now);
  return { state, migration, merge, incoming };
}

/**
 * Imports a backup (any supported schema) into the current progress. Merges,
 * never replaces, and snapshots the current state first so it can be undone.
 */
export function importBackup(
  store: KeyValueStore,
  current: CompanionState,
  text: string,
  ctx: MigrationContext,
): ImportResult {
  const { state, migration, merge } = previewImport(current, text, ctx);
  store.setItem(PREVIOUS_KEY, JSON.stringify(current));
  const saved = saveState(store, state);
  if (!saved.ok) throw new MigrationError(`Imported, but could not save: ${saved.error}`);
  return { state, migration, merge };
}

/** Restores the snapshot taken before the last import, if there is one. */
export function undoImport(store: KeyValueStore, ctx: MigrationContext): CompanionState | null {
  const raw = store.getItem(PREVIOUS_KEY);
  if (raw === null) return null;
  const { state } = migrate(raw, ctx);
  saveState(store, state);
  store.removeItem(PREVIOUS_KEY);
  return state;
}

export function exportBackup(state: CompanionState, now: number): { filename: string; text: string } {
  const day = new Date(now).toISOString().slice(0, 10);
  return { filename: `rdr2-companion-backup-${day}.json`, text: serialiseBackup(state, now) };
}
