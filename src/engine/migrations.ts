/**
 * Non-destructive import and migration of `rdr2_companion_state` backups.
 *
 * Legacy shapes (see docs/legacy-state.md):
 *   v1  { v: 1, ts, done: { "c2-13": 1 }, names, n: { cards: 12 } }
 *       The single-page "RDR2 chronological guide". `done` keys are positional
 *       (`<chapter>-<index>`, waits counted), mapped through frozen aliases.
 *   v2  { version: 2, savedAt, completed: ["c2-13"], settings: { showNames },
 *         collectibles: { cards: 12 } }
 *   v3  { version: 3, savedAt, progress: { "<node id>": { done, at } },
 *         choices: { "<decision id>": "option" | { option, at } },
 *         settings, collectibles }
 *   v4  { schema: 4, updatedAt, completed: { "<node id>": at }, decisions,
 *         counters, prefs, legacy }
 *   v5  The current `CompanionState` (`schema: 5`): v4 plus `checks` (ticked
 *       reference items) and `unlocked` (opened spoiler gates).
 *
 * Guarantees, each covered by tests:
 *   - The input is never mutated.
 *   - Migration runs as a chain (v1→v2→v3→v4→v5), each step pure and small.
 *   - Every legacy completion either maps to a node or is listed in
 *     `unmapped`. Unknown fields are listed too. Nothing is silently dropped.
 *   - A verbatim copy of the legacy payload is archived in `state.legacy`, so
 *     a better mapping in a later release can re-run it.
 *   - Ids the current route does not know (v3/v4) are kept, not deleted.
 */
import type {
  CompanionState,
  CompanionStateV4,
  DecisionId,
  DecisionRecord,
  LegacyImportRecord,
  LegacySchema,
  NodeId,
} from './types';
import { STATE_SCHEMA } from './types';
import { DEFAULT_PREFS } from './state';

export const STORAGE_KEY = 'rdr2_companion_state';

/** v1–v3 collectible keys → current counter keys. Unknown keys pass through unchanged. */
export const LEGACY_COUNTER_KEYS: Readonly<Record<string, string>> = Object.freeze({
  cards: 'cigarette-cards',
  bones: 'dinosaur-bones',
  carvings: 'rock-carvings',
  dream: 'dreamcatchers',
  legend: 'legendary-animals',
  fish: 'legendary-fish',
  chal: 'challenges',
});

export interface MigrationContext {
  /** v1 positional id → node id, from the graph's frozen aliases. */
  readonly v1Aliases: ReadonlyMap<string, NodeId>;
  /** Node ids on the current route: used for reporting only, never for dropping. */
  readonly knownNodes: ReadonlySet<NodeId>;
  readonly knownDecisions: ReadonlySet<DecisionId>;
  readonly now: number;
}

export type DetectedSchema = LegacySchema | typeof STATE_SCHEMA;

export interface MigrationReport {
  readonly fromSchema: DetectedSchema;
  /** Steps applied, e.g. ["v1→v2", "v2→v3", "v3→v4"]. */
  readonly steps: readonly string[];
  readonly completions: number;
  /** Legacy entries that could not be mapped (kept in the archive). */
  readonly unmapped: readonly string[];
  /** Kept as-is but not on the current route, or other things worth knowing. */
  readonly warnings: readonly string[];
}

export interface MigrationResult {
  readonly state: CompanionState;
  readonly report: MigrationReport;
}

export class MigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MigrationError';
  }
}

// ---------------------------------------------------------------------------
// Legacy shapes, as the engine reads them (everything optional: be tolerant)
// ---------------------------------------------------------------------------

export interface LegacyV1 {
  readonly v: 1;
  readonly ts?: unknown;
  readonly done?: unknown;
  readonly names?: unknown;
  readonly n?: unknown;
}

export interface LegacyV2 {
  readonly version: 2;
  readonly savedAt?: unknown;
  readonly completed?: unknown;
  readonly settings?: unknown;
  readonly collectibles?: unknown;
}

export interface LegacyV3 {
  readonly version: 3;
  readonly savedAt?: unknown;
  readonly progress?: unknown;
  readonly choices?: unknown;
  readonly settings?: unknown;
  readonly collectibles?: unknown;
}

const V4_FIELDS = ['schema', 'updatedAt', 'completed', 'decisions', 'counters', 'prefs', 'legacy'];

const KNOWN_FIELDS: Readonly<Record<DetectedSchema, readonly string[]>> = {
  1: ['v', 'ts', 'done', 'names', 'n'],
  2: ['version', 'savedAt', 'completed', 'settings', 'collectibles'],
  3: ['version', 'savedAt', 'progress', 'choices', 'settings', 'collectibles'],
  4: V4_FIELDS,
  5: [...V4_FIELDS, 'checks', 'unlocked'],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type Obj = Record<string, unknown>;

const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Keys that would reach the prototype if ever assigned. Never copied. */
const UNSAFE_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

function entries(x: unknown): [string, unknown][] {
  return isObj(x) ? Object.entries(x) : [];
}

/** Epoch ms from a number or ISO string; null when absent or nonsense. */
function toEpoch(x: unknown): number | null {
  if (typeof x === 'number' && Number.isFinite(x) && x >= 0) return x;
  if (typeof x === 'string' && x.trim() !== '') {
    const t = Date.parse(x);
    return Number.isNaN(t) ? null : t;
  }
  return null;
}

const truthy = (x: unknown): boolean => x === true || x === 1 || x === '1' || x === 'true';

function toCount(x: unknown): number | null {
  const n = typeof x === 'string' ? Number(x) : x;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

function unknownFields(input: Obj, schema: DetectedSchema): string[] {
  const known = new Set(KNOWN_FIELDS[schema]);
  return Object.keys(input)
    .filter((k) => !known.has(k))
    .map((k) => `field:${k}`);
}

function showNames(settings: unknown): boolean {
  return isObj(settings) && truthy(settings['showNames']);
}

// ---------------------------------------------------------------------------
// Detection and unwrapping
// ---------------------------------------------------------------------------

/**
 * Accepts what people actually have: the raw stored object, an export wrapper
 * (`{ state }`, `{ data }`, `{ rdr2_companion_state }`), a JSON string, or a
 * JSON string of a JSON string (copied straight out of localStorage).
 */
export function unwrapBackup(input: unknown): unknown {
  let value = input;
  for (let i = 0; i < 3 && typeof value === 'string'; i++) {
    try {
      value = JSON.parse(value);
    } catch {
      throw new MigrationError('That is not valid JSON.');
    }
  }
  for (let i = 0; i < 3 && isObj(value) && detectSchema(value) === null; i++) {
    const inner = value[STORAGE_KEY] ?? value['state'] ?? value['data'];
    if (inner === undefined) break;
    value = typeof inner === 'string' ? unwrapBackup(inner) : inner;
  }
  return value;
}

export function detectSchema(input: unknown): DetectedSchema | null {
  if (!isObj(input)) return null;
  const marker = input['schema'] ?? input['version'] ?? input['v'];
  if (marker === 1 || marker === 2 || marker === 3 || marker === 4 || marker === 5) return marker;
  if (typeof marker === 'number') return null;
  // No marker: recognise by shape.
  if (isObj(input['done'])) return 1;
  if (Array.isArray(input['completed'])) return 2;
  if (isObj(input['progress'])) return 3;
  if (isObj(input['completed']) && isObj(input['prefs'])) {
    return isObj(input['checks']) || isObj(input['unlocked']) ? 5 : 4;
  }
  return null;
}

// ---------------------------------------------------------------------------
// The chain
// ---------------------------------------------------------------------------

interface StepOutput<T> {
  readonly next: T;
  readonly unmapped: readonly string[];
  readonly warnings: readonly string[];
}

/** v1 → v2: positional `done` map becomes a list; settings and collectibles get names. */
export function migrateV1toV2(input: LegacyV1): StepOutput<LegacyV2> {
  const unmapped: string[] = [];
  const completed: string[] = [];
  for (const [key, value] of entries(input.done)) {
    if (UNSAFE_KEYS.has(key)) unmapped.push(`done:${key}`);
    else if (truthy(value)) completed.push(key);
  }
  if (input.done !== undefined && !isObj(input.done)) unmapped.push('field:done');
  const collectibles: Obj = {};
  for (const [key, value] of entries(input.n)) {
    if (UNSAFE_KEYS.has(key)) unmapped.push(`counter:${key}`);
    else collectibles[key] = value;
  }
  const ts = toEpoch(input.ts);
  return {
    next: {
      version: 2,
      ...(ts !== null ? { savedAt: ts } : {}),
      completed,
      settings: { showNames: truthy(input.names) },
      collectibles,
    },
    unmapped,
    warnings: [],
  };
}

/** v2 → v3: positional ids become stable node ids through the frozen v1 aliases. */
export function migrateV2toV3(input: LegacyV2, ctx: MigrationContext): StepOutput<LegacyV3> {
  const unmapped: string[] = [];
  const progress: Record<NodeId, { done: true; at: number }> = {};
  const list = Array.isArray(input.completed) ? input.completed : [];
  if (input.completed !== undefined && !Array.isArray(input.completed)) unmapped.push('field:completed');
  for (const legacyId of list) {
    const key = String(legacyId);
    const id = ctx.v1Aliases.get(key);
    if (id === undefined) unmapped.push(key);
    else progress[id] = { done: true, at: 0 };
  }
  return {
    next: {
      version: 3,
      ...(input.savedAt !== undefined ? { savedAt: input.savedAt } : {}),
      progress,
      choices: {},
      settings: isObj(input.settings) ? input.settings : {},
      collectibles: isObj(input.collectibles) ? input.collectibles : {},
    },
    unmapped,
    warnings: [],
  };
}

/** v3 → v4: progress, choices, settings and collectibles take their v4 form. */
export function migrateV3toV4(input: LegacyV3, ctx: MigrationContext): StepOutput<Omit<CompanionStateV4, 'legacy'>> {
  const unmapped: string[] = [];
  const warnings: string[] = [];

  const completed: Record<NodeId, number> = {};
  for (const [id, value] of entries(input.progress)) {
    if (UNSAFE_KEYS.has(id)) {
      unmapped.push(`progress:${id}`);
      continue;
    }
    const done = isObj(value) ? truthy(value['done']) : truthy(value);
    if (!done) continue;
    completed[id] = (isObj(value) ? toEpoch(value['at']) : null) ?? 0;
    if (!ctx.knownNodes.has(id)) warnings.push(`Kept "${id}", which is not on the current route.`);
  }

  const decisions: Record<DecisionId, DecisionRecord> = {};
  for (const [id, value] of entries(input.choices)) {
    if (UNSAFE_KEYS.has(id)) {
      unmapped.push(`choice:${id}`);
      continue;
    }
    const option = typeof value === 'string' ? value : isObj(value) ? value['option'] : undefined;
    if (typeof option !== 'string' || option === '') {
      unmapped.push(`choice:${id}`);
      continue;
    }
    decisions[id] = { option, at: (isObj(value) ? toEpoch(value['at']) : null) ?? 0 };
    if (!ctx.knownDecisions.has(id)) warnings.push(`Kept choice "${id}", which is not on the current route.`);
  }

  const counters: Record<string, number> = {};
  for (const [key, value] of entries(input.collectibles)) {
    const count = toCount(value);
    if (count === null) {
      unmapped.push(`counter:${key}`);
      continue;
    }
    const mapped = LEGACY_COUNTER_KEYS[key] ?? key;
    counters[mapped] = Math.max(count, counters[mapped] ?? 0);
  }

  return {
    next: {
      schema: 4,
      updatedAt: toEpoch(input.savedAt) ?? ctx.now,
      completed,
      decisions,
      counters,
      prefs: { ...DEFAULT_PREFS, revealMissionNames: showNames(input.settings) },
    },
    unmapped,
    warnings,
  };
}

interface ReadOutput<T> {
  readonly state: T;
  readonly unmapped: string[];
  readonly warnings: string[];
}

/** Epoch-ms map from an object, skipping unsafe keys. Unknown node ids are kept, with a warning. */
function timestamps(
  value: unknown,
  label: string,
  unmapped: string[],
  warn?: (id: string) => string | null,
  warnings?: string[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, at] of entries(value)) {
    if (UNSAFE_KEYS.has(id)) {
      unmapped.push(`${label}:${id}`);
      continue;
    }
    out[id] = toEpoch(at) ?? 0;
    const w = warn?.(id);
    if (w && warnings) warnings.push(w);
  }
  return out;
}

/** Reads a v4-shaped object into a well-formed v4 state, keeping every id. */
export function readV4(input: Obj, ctx: MigrationContext): ReadOutput<CompanionStateV4> {
  const warnings: string[] = [];
  const unmapped = unknownFields(input, 4).filter((f) => f !== 'field:checks' && f !== 'field:unlocked');

  const completed = timestamps(
    input['completed'],
    'completed',
    unmapped,
    (id) => (ctx.knownNodes.has(id) ? null : `Kept "${id}", which is not on the current route.`),
    warnings,
  );
  const decisions: Record<DecisionId, DecisionRecord> = {};
  for (const [id, rec] of entries(input['decisions'])) {
    const option = isObj(rec) ? rec['option'] : undefined;
    if (UNSAFE_KEYS.has(id) || typeof option !== 'string') {
      unmapped.push(`decision:${id}`);
      continue;
    }
    decisions[id] = { option, at: toEpoch(isObj(rec) ? rec['at'] : undefined) ?? 0 };
  }
  const counters: Record<string, number> = {};
  for (const [key, value] of entries(input['counters'])) {
    const count = toCount(value);
    if (UNSAFE_KEYS.has(key) || count === null) unmapped.push(`counter:${key}`);
    else counters[key] = count;
  }
  const prefs = isObj(input['prefs']) ? input['prefs'] : {};
  const legacy = Array.isArray(input['legacy']) ? (input['legacy'] as LegacyImportRecord[]) : [];

  return {
    state: {
      schema: 4,
      updatedAt: toEpoch(input['updatedAt']) ?? ctx.now,
      completed,
      decisions,
      counters,
      prefs: { ...DEFAULT_PREFS, revealMissionNames: truthy(prefs['revealMissionNames']) },
      legacy,
    },
    unmapped,
    warnings,
  };
}

/** v4 → v5: nothing ticked in the new reference checklists yet, no spoiler gates opened. */
export function migrateV4toV5(input: CompanionStateV4): StepOutput<CompanionState> {
  return { next: { ...input, schema: STATE_SCHEMA, checks: {}, unlocked: {} }, unmapped: [], warnings: [] };
}

/** Coerces something that claims to be the current schema into a well-formed state, keeping every id. */
export function normaliseCurrent(input: Obj, ctx: MigrationContext): MigrationResult {
  const v4 = readV4(input, ctx);
  const unmapped = [...v4.unmapped];
  const checks = timestamps(input['checks'], 'check', unmapped);
  const unlocked = timestamps(input['unlocked'], 'unlocked', unmapped);
  const state: CompanionState = { ...v4.state, schema: STATE_SCHEMA, checks, unlocked };
  return {
    state,
    report: {
      fromSchema: STATE_SCHEMA,
      steps: [],
      completions: Object.keys(state.completed).length,
      unmapped,
      warnings: v4.warnings,
    },
  };
}

/**
 * Migrates any supported backup to the current schema. Throws
 * `MigrationError` only when the input is unreadable or from a newer app.
 */
export function migrate(input: unknown, ctx: MigrationContext): MigrationResult {
  const value = unwrapBackup(input);
  if (!isObj(value)) throw new MigrationError('That backup is not an object.');
  const marker = value['schema'] ?? value['version'] ?? value['v'];
  if (typeof marker === 'number' && marker > STATE_SCHEMA) {
    throw new MigrationError(`That backup is from a newer version of the app (schema ${marker}). Update first.`);
  }
  const schema = detectSchema(value);
  if (schema === null) throw new MigrationError('That does not look like an RDR2 companion backup.');
  if (schema === STATE_SCHEMA) return normaliseCurrent(value, ctx);

  const raw: unknown = structuredClone(value);
  const unmapped: string[] = schema === 4 ? [] : unknownFields(value, schema);
  const warnings: string[] = [];
  const steps: string[] = [];

  const run = <T>(label: string, out: StepOutput<T>): T => {
    steps.push(label);
    unmapped.push(...out.unmapped);
    warnings.push(...out.warnings);
    return out.next;
  };

  let v4: CompanionStateV4;
  if (schema === 4) {
    const read = readV4(value, ctx);
    unmapped.push(...read.unmapped);
    warnings.push(...read.warnings);
    v4 = read.state;
  } else {
    let current: unknown = value;
    let from: LegacySchema = schema;
    if (from === 1) {
      current = run('v1→v2', migrateV1toV2(current as LegacyV1));
      from = 2;
    }
    if (from === 2) {
      current = run('v2→v3', migrateV2toV3(current as LegacyV2, ctx));
      from = 3;
    }
    v4 = { ...run('v3→v4', migrateV3toV4(current as LegacyV3, ctx)), legacy: [] };
  }
  const v5 = run('v4→v5', migrateV4toV5(v4));

  const record: LegacyImportRecord = {
    fromSchema: schema,
    importedAt: ctx.now,
    sourceSavedAt: toEpoch(value['ts'] ?? value['savedAt'] ?? value['updatedAt']),
    raw,
    unmapped: [...unmapped],
  };
  return {
    state: { ...v5, legacy: [...v4.legacy, record] },
    report: {
      fromSchema: schema,
      steps,
      completions: Object.keys(v5.completed).length,
      unmapped,
      warnings,
    },
  };
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export interface BackupFile {
  readonly app: 'rdr2-guide';
  readonly key: typeof STORAGE_KEY;
  readonly exportedAt: string;
  readonly state: CompanionState;
}

export function serialiseBackup(state: CompanionState, now: number): string {
  const file: BackupFile = { app: 'rdr2-guide', key: STORAGE_KEY, exportedAt: new Date(now).toISOString(), state };
  return JSON.stringify(file, null, 2);
}
