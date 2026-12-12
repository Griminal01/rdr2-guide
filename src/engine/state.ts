/**
 * Pure state transitions. Every player-driven change goes through the
 * spoiler-safe view: you cannot tick, or record a choice for, anything the
 * firewall has not revealed. The one exception is `catchUpTo`, below.
 */
import type { CompanionState, DecisionId, DecisionRecord, NodeId, Prefs } from './types';
import { STATE_SCHEMA } from './types';
import { isDone, ownValue, type Graph, type SpoilerSafeView } from './graph';

export class FirewallError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FirewallError';
  }
}

export const DEFAULT_PREFS: Prefs = Object.freeze({ revealMissionNames: false });

export function createEmptyState(now = 0): CompanionState {
  return {
    schema: STATE_SCHEMA,
    updatedAt: now,
    completed: {},
    decisions: {},
    counters: {},
    checks: {},
    unlocked: {},
    prefs: DEFAULT_PREFS,
    legacy: [],
  };
}

export function setNodeDone(
  view: SpoilerSafeView,
  state: CompanionState,
  id: NodeId,
  done: boolean,
  now: number,
): CompanionState {
  if (!view.byId.has(id)) throw new FirewallError(`Node "${id}" is not visible yet`);
  if (done === isDone(state, id)) return state;
  const completed = { ...state.completed };
  if (done) completed[id] = now;
  else delete completed[id];
  return { ...state, completed, updatedAt: now };
}

export function recordDecision(
  view: SpoilerSafeView,
  state: CompanionState,
  decision: DecisionId,
  option: string,
  now: number,
): CompanionState {
  const site = view.nodes.find((n) => n.decision?.id === decision);
  if (!site?.decision) throw new FirewallError(`Decision "${decision}" is not visible yet`);
  if (!site.decision.options.some((o) => o.id === option)) {
    throw new RangeError(`"${option}" is not an option of "${decision}"`);
  }
  return { ...state, decisions: { ...state.decisions, [decision]: { option, at: now } }, updatedAt: now };
}

export function clearDecision(
  view: SpoilerSafeView,
  state: CompanionState,
  decision: DecisionId,
  now: number,
): CompanionState {
  if (!view.nodes.some((n) => n.decision?.id === decision)) {
    throw new FirewallError(`Decision "${decision}" is not visible yet`);
  }
  if (!Object.hasOwn(state.decisions, decision)) return state;
  const decisions = { ...state.decisions };
  delete decisions[decision];
  return { ...state, decisions, updatedAt: now };
}

/**
 * Catching up, for a player who is already partway through the game: ticks
 * every story mission (and, with `sideSteps`, every other step) in the parts
 * of the story before `part` (1-based story order), so that part is the one
 * they are in. It never unticks anything.
 *
 * This is the one change that reaches past the spoiler-safe view, and only
 * because the player has said, by number, where they are: the caller shows
 * parts as numbers and reports the result as counts, never names.
 */
export function catchUpTo(graph: Graph, state: CompanionState, part: number, sideSteps: boolean, now: number): CompanionState {
  if (!Number.isInteger(part) || part < 2 || part > graph.chapters.length) {
    throw new RangeError(`There is no part ${part} to catch up to`);
  }
  const completed = { ...state.completed };
  let ticked = 0;
  for (const ch of graph.chapters) {
    if (ch.order >= part) continue;
    for (const id of graph.byChapter.get(ch.id) ?? []) {
      if (Object.hasOwn(completed, id)) continue;
      if (!sideSteps && graph.nodes.get(id)?.kind !== 'main') continue;
      completed[id] = now;
      ticked++;
    }
  }
  return ticked === 0 ? state : { ...state, completed, updatedAt: now };
}

/** A choice from a reference guide: where it is made and what may be chosen. */
export interface ChoiceSite {
  readonly id: DecisionId;
  readonly node: NodeId;
  readonly options: readonly string[];
}

/**
 * Logs (or, with `null`, forgets) a reference-guide choice. Like the engine's
 * own decisions, it can only be logged once the step that makes it is done.
 */
export function recordGuideChoice(
  state: CompanionState,
  site: ChoiceSite,
  option: string | null,
  now: number,
): CompanionState {
  if (!isDone(state, site.node)) throw new FirewallError(`Choice "${site.id}" belongs to a step that is not done`);
  if (option === null) {
    if (!Object.hasOwn(state.decisions, site.id)) return state;
    const decisions = { ...state.decisions };
    delete decisions[site.id];
    return { ...state, decisions, updatedAt: now };
  }
  if (!site.options.includes(option)) throw new RangeError(`"${option}" is not an option of "${site.id}"`);
  return { ...state, decisions: { ...state.decisions, [site.id]: { option, at: now } }, updatedAt: now };
}

export function setCounter(state: CompanionState, key: string, value: number, now: number): CompanionState {
  const v = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
  if (ownValue(state.counters, key) === v) return state;
  return { ...state, counters: { ...state.counters, [key]: v }, updatedAt: now };
}

/** Ticks or unticks a reference item (checklist entry, satchel, talisman…). */
export function setCheck(state: CompanionState, id: string, done: boolean, now: number): CompanionState {
  if (done === Object.hasOwn(state.checks, id)) return state;
  const checks = { ...state.checks };
  if (done) checks[id] = now;
  else delete checks[id];
  return { ...state, checks, updatedAt: now };
}

/** Opens or closes a spoiler gate. Which gates may open when is the caller's rule. */
export function setUnlocked(state: CompanionState, gate: string, open: boolean, now: number): CompanionState {
  if (open === Object.hasOwn(state.unlocked, gate)) return state;
  const unlocked = { ...state.unlocked };
  if (open) unlocked[gate] = now;
  else delete unlocked[gate];
  return { ...state, unlocked, updatedAt: now };
}

export function setPrefs(state: CompanionState, patch: Partial<Prefs>, now: number): CompanionState {
  return { ...state, prefs: { ...state.prefs, ...patch }, updatedAt: now };
}

// ---------------------------------------------------------------------------
// Non-destructive merge (used when importing a backup into existing progress)
// ---------------------------------------------------------------------------

export interface DecisionConflict {
  readonly decision: DecisionId;
  readonly kept: DecisionRecord;
  readonly setAside: DecisionRecord;
}

export interface MergeReport {
  /** Completions the incoming state added. */
  readonly addedCompletions: number;
  readonly addedDecisions: number;
  /** Both sides recorded different choices; the more recent one is kept. */
  readonly decisionConflicts: readonly DecisionConflict[];
  /** Counters raised to the incoming value. */
  readonly raisedCounters: readonly string[];
  /** Ticked items and opened gates the incoming state added. */
  readonly addedChecks: number;
  readonly addedUnlocks: number;
}

const earliestKnown = (a: number, b: number): number => (a === 0 ? b : b === 0 ? a : Math.min(a, b));

/** Union of two timestamp maps, keeping the earliest known time. Returns how many keys were new. */
function unionEarliest(
  base: Readonly<Record<string, number>>,
  incoming: Readonly<Record<string, number>>,
): [Record<string, number>, number] {
  const out: Record<string, number> = { ...base };
  let added = 0;
  for (const [id, at] of Object.entries(incoming)) {
    const existing = ownValue(out, id);
    if (existing === undefined) {
      out[id] = at;
      added += 1;
    } else {
      out[id] = earliestKnown(existing, at);
    }
  }
  return [out, added];
}

/**
 * Merges `incoming` into `base` without losing anything from `base`:
 * completions, ticked items and opened gates are unioned, counters take the
 * higher value, the device's own preferences win, and import history is
 * appended. Where both sides recorded
 * a different choice, the more recently recorded one is kept (ties keep
 * `base`) and the other is reported.
 */
export function mergeStates(
  base: CompanionState,
  incoming: CompanionState,
  now: number,
): { state: CompanionState; report: MergeReport } {
  const [completed, addedCompletions] = unionEarliest(base.completed, incoming.completed);
  const [checks, addedChecks] = unionEarliest(base.checks, incoming.checks);
  const [unlocked, addedUnlocks] = unionEarliest(base.unlocked, incoming.unlocked);

  const decisions: Record<DecisionId, DecisionRecord> = { ...base.decisions };
  let addedDecisions = 0;
  const decisionConflicts: DecisionConflict[] = [];
  for (const [id, rec] of Object.entries(incoming.decisions)) {
    const existing = ownValue(decisions, id);
    if (!existing) {
      decisions[id] = rec;
      addedDecisions += 1;
    } else if (existing.option !== rec.option) {
      const keepIncoming = rec.at > existing.at;
      const kept = keepIncoming ? rec : existing;
      decisions[id] = kept;
      decisionConflicts.push({ decision: id, kept, setAside: keepIncoming ? existing : rec });
    }
  }

  const counters: Record<string, number> = { ...base.counters };
  const raisedCounters: string[] = [];
  for (const [key, value] of Object.entries(incoming.counters)) {
    const existing = ownValue(counters, key) ?? 0;
    if (value > existing) {
      counters[key] = value;
      raisedCounters.push(key);
    }
  }

  return {
    state: {
      schema: STATE_SCHEMA,
      updatedAt: now,
      completed,
      decisions,
      counters,
      checks,
      unlocked,
      prefs: base.prefs,
      legacy: [...base.legacy, ...incoming.legacy],
    },
    report: { addedCompletions, addedDecisions, decisionConflicts, raisedCounters, addedChecks, addedUnlocks },
  };
}
