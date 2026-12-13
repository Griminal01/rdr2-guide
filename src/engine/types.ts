/**
 * Shared types for the state engine. The engine is pure: no DOM, no storage,
 * no clock. Callers pass `now` in wherever a timestamp is needed.
 */

export type NodeId = string;
export type ChapterId = string;
export type DecisionId = string;

export const NODE_KINDS = ['main', 'stranger', 'robbery', 'bounty', 'grave', 'visit', 'camp'] as const;
export type NodeKind = (typeof NODE_KINDS)[number];

export interface ChapterDef {
  readonly id: ChapterId;
  /** 1-based story order. Chapters unlock strictly in this order. */
  readonly order: number;
  readonly title: string;
  readonly camp: string;
  readonly length?: string;
  readonly roam?: string;
  readonly honour?: string;
  /**
   * The story mission after which this chapter's leftovers are gone for good.
   * Defaults to the chapter's last story mission. The pre-finale audit fires
   * when this is your next story mission.
   */
  readonly pointOfNoReturn?: NodeId;
  /** Spoiler-safe checks shown in this chapter's audit (camp activities, trophies…). */
  readonly auditNotes?: readonly string[];
}

export interface DecisionOption {
  readonly id: string;
  readonly label: string;
}

/** A choice the player makes during a node. Shown only once that node is done. */
export interface DecisionDef {
  readonly id: DecisionId;
  readonly prompt: string;
  readonly options: readonly DecisionOption[];
}

/** Contextual note on a downstream node, triggered by a remembered decision. */
export interface ReminderDef {
  readonly decision: DecisionId;
  /** Only these choices trigger it. Omit to trigger on any recorded choice. */
  readonly options?: readonly string[];
  readonly text: string;
  /** The triggering choice means this step never appears on your playthrough. */
  readonly unavailable?: true;
}

export interface MissableDef {
  /** The node is permanently lost once this node is completed. */
  readonly before: NodeId;
  /** Spoiler-safe explanation. Must not name or describe the deadline's events. */
  readonly note: string;
}

export interface NodeDef {
  readonly id: NodeId;
  readonly chapter: ChapterId;
  readonly kind: NodeKind;
  readonly title: string;
  /** Prerequisites: every one must be done before this node is available. */
  readonly requires: readonly NodeId[];
  /** In-game time to pass before this step, e.g. "Next day". */
  readonly wait?: string;
  /** High-value interlude: unlocks something tangible (gear, ability, upgrade). */
  readonly value?: 'high';
  readonly valueNote?: string;
  /**
   * The step only starts a collection that runs for most of the game (cards,
   * bones, carvings…): one short line on what to do now. A later "(finish)"
   * step closes it.
   */
  readonly collection?: string;
  readonly missable?: MissableDef;
  readonly decision?: DecisionDef;
  readonly reminders?: readonly ReminderDef[];
  /** Extra search terms. Spoiler rules apply: nothing from later chapters. */
  readonly keywords?: readonly string[];
  /** Frozen alias used by the v1 page (`<chapter>-<index>`). */
  readonly v1?: string;
}

// ---------------------------------------------------------------------------
// Persisted state (schema 5, stored under `rdr2_companion_state`)
// ---------------------------------------------------------------------------

export const STATE_SCHEMA = 5 as const;

export interface DecisionRecord {
  readonly option: string;
  /** Epoch ms when recorded; 0 when the source did not say. */
  readonly at: number;
}

export interface Prefs {
  /** Show the next story mission's name without a tap. Off by default. */
  readonly revealMissionNames: boolean;
}

export type LegacySchema = 1 | 2 | 3 | 4;

export interface LegacyImportRecord {
  readonly fromSchema: LegacySchema;
  readonly importedAt: number;
  /** When the legacy app last saved, if it said; epoch ms. */
  readonly sourceSavedAt: number | null;
  /** Verbatim copy of the payload, so a later, better mapping can re-run it. */
  readonly raw: unknown;
  /** Legacy ids or fields that could not be mapped. Kept, never dropped. */
  readonly unmapped: readonly string[];
}

export interface CompanionState {
  readonly schema: typeof STATE_SCHEMA;
  readonly updatedAt: number;
  /**
   * Completed node ids → epoch ms (0 when unknown). Ids the current route does
   * not know are kept as they are: the engine ignores them, nothing deletes them.
   */
  readonly completed: Readonly<Record<NodeId, number>>;
  readonly decisions: Readonly<Record<DecisionId, DecisionRecord>>;
  /** Collectible counters, e.g. `cigarette-cards`, and pelt tallies (`pelt:<satchel>:<animal>`). */
  readonly counters: Readonly<Record<string, number>>;
  /**
   * Ticked reference items (checklists, satchels, talismans) → epoch ms. Keys
   * are the data modules' permanent ids; unknown ones are kept, never deleted.
   */
  readonly checks: Readonly<Record<string, number>>;
  /** Spoiler gates the player has opened (chapter guide id → epoch ms). */
  readonly unlocked: Readonly<Record<string, number>>;
  readonly prefs: Prefs;
  readonly legacy: readonly LegacyImportRecord[];
}

/** The schema-4 shape, kept so its migration step stays typed. */
export type CompanionStateV4 = Omit<CompanionState, 'schema' | 'checks' | 'unlocked'> & { readonly schema: 4 };

/** British English labels for each kind of step. */
export const KIND_LABEL: Readonly<Record<NodeKind, string>> = Object.freeze({
  main: 'Story mission',
  stranger: 'Stranger',
  robbery: 'Robbery',
  bounty: 'Bounty',
  grave: 'Grave',
  visit: 'Visit',
  camp: 'Camp',
});
