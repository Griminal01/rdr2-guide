/**
 * The route DAG, progress evaluation, and the Spoiler Firewall.
 *
 * Everything the UI, search and recommender see comes from `createView()`,
 * which copies out only nodes the player has reached (done, available or
 * missed) in chapters the player has reached. The raw `Graph` never leaves the
 * engine; `VisibleNode` and `VisibleChapter` carry a brand so a raw `NodeDef`
 * cannot be passed where a visible one is expected.
 */
import type {
  ChapterDef,
  ChapterId,
  CompanionState,
  DecisionDef,
  DecisionId,
  DecisionRecord,
  MissableDef,
  NodeDef,
  NodeId,
  NodeKind,
} from './types';
import { NODE_KINDS } from './types';

// ---------------------------------------------------------------------------
// Graph construction and validation
// ---------------------------------------------------------------------------

export class GraphError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid route graph:\n- ${issues.join('\n- ')}`);
    this.name = 'GraphError';
    this.issues = issues;
  }
}

export interface DecisionSite {
  readonly node: NodeId;
  readonly def: DecisionDef;
}

export interface Graph {
  /** In story order. */
  readonly chapters: readonly ChapterDef[];
  readonly chapterIndex: ReadonlyMap<ChapterId, number>;
  readonly nodes: ReadonlyMap<NodeId, NodeDef>;
  /** Topological order, stable with respect to the input order. */
  readonly order: readonly NodeId[];
  readonly position: ReadonlyMap<NodeId, number>;
  /** Node ids per chapter, in topological order. */
  readonly byChapter: ReadonlyMap<ChapterId, readonly NodeId[]>;
  /** The last story mission of each chapter. */
  readonly finale: ReadonlyMap<ChapterId, NodeId>;
  /** Where each chapter's leftovers are lost (the finale unless the data says otherwise). */
  readonly pointOfNoReturn: ReadonlyMap<ChapterId, NodeId>;
  /** Story missions in topological order. */
  readonly mainline: readonly NodeId[];
  /** 1-based story mission number. */
  readonly mainNumber: ReadonlyMap<NodeId, number>;
  readonly decisions: ReadonlyMap<DecisionId, DecisionSite>;
  readonly v1Aliases: ReadonlyMap<string, NodeId>;
}

/**
 * Builds and validates the DAG. Throws `GraphError` listing every problem
 * found, so a bad data edit fails loudly in tests and CI rather than in play.
 */
export function buildGraph(chapters: readonly ChapterDef[], nodes: readonly NodeDef[]): Graph {
  const issues: string[] = [];

  const sortedChapters = [...chapters].sort((a, b) => a.order - b.order);
  const chapterIndex = new Map<ChapterId, number>();
  sortedChapters.forEach((ch, i) => {
    if (chapterIndex.has(ch.id)) issues.push(`Duplicate chapter id "${ch.id}"`);
    chapterIndex.set(ch.id, i);
    const prev = sortedChapters[i - 1];
    if (prev && prev.order === ch.order) issues.push(`Chapters "${prev.id}" and "${ch.id}" share order ${ch.order}`);
  });

  const byId = new Map<NodeId, NodeDef>();
  const inputIndex = new Map<NodeId, number>();
  nodes.forEach((n, i) => {
    if (byId.has(n.id)) {
      issues.push(`Duplicate node id "${n.id}"`);
      return;
    }
    byId.set(n.id, n);
    inputIndex.set(n.id, i);
    if (!chapterIndex.has(n.chapter)) issues.push(`Node "${n.id}" is in unknown chapter "${n.chapter}"`);
    if (!(NODE_KINDS as readonly string[]).includes(n.kind)) issues.push(`Node "${n.id}" has unknown kind "${n.kind}"`);
  });

  for (const n of byId.values()) {
    for (const r of n.requires) {
      if (r === n.id) issues.push(`Node "${n.id}" requires itself`);
      else if (!byId.has(r)) issues.push(`Node "${n.id}" requires unknown node "${r}"`);
    }
  }
  if (issues.length) throw new GraphError(issues);

  // Kahn's algorithm. Ties go to the earliest input position, so the authored
  // route order survives wherever the edges allow it.
  const indegree = new Map<NodeId, number>();
  const dependents = new Map<NodeId, NodeId[]>();
  for (const n of byId.values()) {
    const reqs = new Set(n.requires);
    indegree.set(n.id, reqs.size);
    for (const r of reqs) {
      const list = dependents.get(r);
      if (list) list.push(n.id);
      else dependents.set(r, [n.id]);
    }
  }
  const ready: NodeId[] = [];
  const pushReady = (id: NodeId): void => {
    const key = inputIndex.get(id) ?? 0;
    let lo = 0;
    let hi = ready.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((inputIndex.get(ready[mid] as NodeId) ?? 0) < key) lo = mid + 1;
      else hi = mid;
    }
    ready.splice(lo, 0, id);
  };
  for (const [id, deg] of indegree) if (deg === 0) pushReady(id);
  const order: NodeId[] = [];
  while (ready.length) {
    const id = ready.shift() as NodeId;
    order.push(id);
    for (const d of dependents.get(id) ?? []) {
      const deg = (indegree.get(d) ?? 0) - 1;
      indegree.set(d, deg);
      if (deg === 0) pushReady(d);
    }
  }
  if (order.length !== byId.size) {
    const stuck = [...byId.keys()].filter((id) => !order.includes(id));
    throw new GraphError([`Cycle detected among: ${stuck.join(', ')}`]);
  }
  const position = new Map(order.map((id, i) => [id, i] as const));

  // Ancestor sets, built in topological order so each is computed once.
  const ancestors = new Map<NodeId, ReadonlySet<NodeId>>();
  for (const id of order) {
    const n = byId.get(id) as NodeDef;
    const set = new Set<NodeId>();
    for (const r of n.requires) {
      set.add(r);
      for (const a of ancestors.get(r) ?? []) set.add(a);
    }
    ancestors.set(id, set);
  }

  const byChapter = new Map<ChapterId, NodeId[]>(sortedChapters.map((c) => [c.id, []]));
  const mainline: NodeId[] = [];
  for (const id of order) {
    const n = byId.get(id) as NodeDef;
    byChapter.get(n.chapter)?.push(id);
    if (n.kind === 'main') mainline.push(id);
  }
  const mainNumber = new Map(mainline.map((id, i) => [id, i + 1] as const));

  const finale = new Map<ChapterId, NodeId>();
  const pointOfNoReturn = new Map<ChapterId, NodeId>();
  for (const ch of sortedChapters) {
    const mains = (byChapter.get(ch.id) ?? []).filter((id) => byId.get(id)?.kind === 'main');
    const last = mains[mains.length - 1];
    if (last === undefined) {
      issues.push(`Chapter "${ch.id}" has no story mission`);
      continue;
    }
    finale.set(ch.id, last);
    const pnr = ch.pointOfNoReturn ?? last;
    if (!mains.includes(pnr)) issues.push(`Chapter "${ch.id}" point of no return "${pnr}" is not one of its story missions`);
    pointOfNoReturn.set(ch.id, pnr);
  }

  for (const n of byId.values()) {
    const ci = chapterIndex.get(n.chapter) ?? 0;
    // Nothing may depend on a later chapter: that would make later content a
    // prerequisite for earlier content and break chapter gating.
    for (const r of n.requires) {
      const rc = chapterIndex.get((byId.get(r) as NodeDef).chapter) ?? 0;
      if (rc > ci) issues.push(`Node "${n.id}" requires "${r}" from a later chapter`);
    }
    // Every node after the first chapter must sit behind the previous finale,
    // otherwise it could become available before its chapter is reached.
    const prevChapter = sortedChapters[ci - 1];
    if (prevChapter) {
      const prevFinale = finale.get(prevChapter.id);
      if (prevFinale && !ancestors.get(n.id)?.has(prevFinale)) {
        issues.push(`Node "${n.id}" is not gated behind the "${prevChapter.id}" finale`);
      }
    }
    if (n.missable) checkMissable(n, n.missable, byId, ancestors, issues);
  }

  const decisions = new Map<DecisionId, DecisionSite>();
  for (const n of byId.values()) {
    const d = n.decision;
    if (!d) continue;
    if (decisions.has(d.id)) issues.push(`Duplicate decision id "${d.id}"`);
    decisions.set(d.id, { node: n.id, def: d });
    if (d.options.length < 2) issues.push(`Decision "${d.id}" needs at least two options`);
    const optionIds = new Set(d.options.map((o) => o.id));
    if (optionIds.size !== d.options.length) issues.push(`Decision "${d.id}" has duplicate option ids`);
  }
  for (const n of byId.values()) {
    for (const r of n.reminders ?? []) {
      const site = decisions.get(r.decision);
      if (!site) {
        issues.push(`Node "${n.id}" has a reminder for unknown decision "${r.decision}"`);
        continue;
      }
      for (const o of r.options ?? []) {
        if (!site.def.options.some((opt) => opt.id === o)) {
          issues.push(`Node "${n.id}" reminder names unknown option "${o}" of "${r.decision}"`);
        }
      }
      if (!ancestors.get(n.id)?.has(site.node)) {
        issues.push(`Node "${n.id}" reminder for "${r.decision}" is not downstream of "${site.node}"`);
      }
    }
  }

  const v1Aliases = new Map<string, NodeId>();
  for (const n of byId.values()) {
    if (n.v1 === undefined) continue;
    if (v1Aliases.has(n.v1)) issues.push(`Duplicate v1 alias "${n.v1}"`);
    v1Aliases.set(n.v1, n.id);
  }

  if (issues.length) throw new GraphError(issues);

  return {
    chapters: sortedChapters,
    chapterIndex,
    nodes: byId,
    order,
    position,
    byChapter,
    finale,
    pointOfNoReturn,
    mainline,
    mainNumber,
    decisions,
    v1Aliases,
  };
}

function checkMissable(
  n: NodeDef,
  m: MissableDef,
  byId: ReadonlyMap<NodeId, NodeDef>,
  ancestors: ReadonlyMap<NodeId, ReadonlySet<NodeId>>,
  issues: string[],
): void {
  const deadline = byId.get(m.before);
  if (!deadline) {
    issues.push(`Node "${n.id}" is missable before unknown node "${m.before}"`);
    return;
  }
  if (deadline.kind !== 'main') issues.push(`Node "${n.id}" deadline "${m.before}" must be a story mission`);
  if (m.before === n.id || ancestors.get(n.id)?.has(m.before)) {
    issues.push(`Node "${n.id}" can never be done: its deadline "${m.before}" comes first`);
  }
}

// ---------------------------------------------------------------------------
// Progress evaluation
// ---------------------------------------------------------------------------

export type NodeStatus = 'done' | 'available' | 'missed' | 'upcoming' | 'locked';

export interface Progress {
  readonly status: ReadonlyMap<NodeId, NodeStatus>;
  /** Chapters the player has reached, in story order. */
  readonly reached: ReadonlySet<ChapterId>;
  /** The furthest reached chapter still in progress; null once the story is complete. */
  readonly current: ChapterId | null;
  /** The next story mission to play; null when none is available. */
  readonly nextMain: NodeId | null;
}

export const isDone = (state: CompanionState, id: NodeId): boolean => Object.hasOwn(state.completed, id);

/** Reads an own property only, so ids such as "constructor" never hit the prototype. */
export const ownValue = <T>(record: Readonly<Record<string, T>>, key: string): T | undefined =>
  Object.hasOwn(record, key) ? record[key] : undefined;

/**
 * Works out where the player is. A chapter is reached when the previous
 * chapter's finale is done, or when any of its own nodes is done (an imported
 * backup is evidence the player got there). Ids the graph does not know are
 * ignored, never deleted.
 */
export function evaluate(graph: Graph, state: CompanionState): Progress {
  const last = graph.chapters.length - 1;
  let frontier = 0;
  graph.chapters.forEach((ch, i) => {
    const fin = graph.finale.get(ch.id);
    if (fin && isDone(state, fin)) frontier = Math.max(frontier, Math.min(i + 1, last));
  });
  for (const id of Object.keys(state.completed)) {
    const n = graph.nodes.get(id);
    if (n) frontier = Math.max(frontier, graph.chapterIndex.get(n.chapter) ?? 0);
  }
  const reached = new Set(graph.chapters.slice(0, frontier + 1).map((c) => c.id));

  const status = new Map<NodeId, NodeStatus>();
  for (const id of graph.order) {
    const n = graph.nodes.get(id) as NodeDef;
    let s: NodeStatus;
    if (!reached.has(n.chapter)) s = 'locked';
    else if (isDone(state, id)) s = 'done';
    else if (n.missable && isDone(state, n.missable.before)) s = 'missed';
    else if (n.requires.every((r) => isDone(state, r))) s = 'available';
    else s = 'upcoming';
    status.set(id, s);
  }

  const frontierChapter = graph.chapters[frontier] as ChapterDef;
  const frontierFinale = graph.finale.get(frontierChapter.id);
  const complete = frontier === last && frontierFinale !== undefined && isDone(state, frontierFinale);
  const nextMain = graph.mainline.find((id) => status.get(id) === 'available') ?? null;

  return { status, reached, current: complete ? null : frontierChapter.id, nextMain };
}

// ---------------------------------------------------------------------------
// The Spoiler Firewall
// ---------------------------------------------------------------------------

declare const VISIBLE: unique symbol;

export type VisibleStatus = 'done' | 'available' | 'missed';

export interface VisibleMissable {
  /** Spoiler-safe explanation from the data. */
  readonly note: string;
  /** The deadline's id, only once the deadline itself is visible. */
  readonly deadline: NodeId | null;
  /**
   * Story missions you can still finish before the deadline mission (0 means
   * the deadline is your next story mission). Null while the deadline lies in a
   * chapter you have not reached.
   */
  readonly storyMissionsBeforeDeadline: number | null;
  /** The chapter the deadline falls in, only when reached. */
  readonly dueInChapter: ChapterId | null;
}

export interface VisibleDecision extends DecisionDef {
  readonly recorded: DecisionRecord | null;
}

export interface ActiveReminder {
  readonly decision: DecisionId;
  readonly option: string;
  readonly text: string;
  readonly unavailable: boolean;
}

export interface VisibleNode {
  readonly [VISIBLE]: true;
  readonly id: NodeId;
  readonly chapter: ChapterId;
  readonly kind: NodeKind;
  readonly title: string;
  readonly status: VisibleStatus;
  /** Route position, for stable ordering. */
  readonly position: number;
  /** Story mission number; null for side content. */
  readonly number: number | null;
  readonly isNextMain: boolean;
  readonly isFinale: boolean;
  readonly wait: string | null;
  readonly value: 'high' | null;
  readonly valueNote: string | null;
  /** Set when the step only starts a long collection: what to do now. */
  readonly collection: string | null;
  readonly keywords: readonly string[];
  readonly missable: VisibleMissable | null;
  /** The choice made during this node: exposed only once the node is done. */
  readonly decision: VisibleDecision | null;
  /** Reminders triggered by decisions the player has recorded. */
  readonly reminders: readonly ActiveReminder[];
  /** A recorded choice means this step never appears on this playthrough. */
  readonly unavailable: boolean;
}

export interface VisibleChapter {
  readonly [VISIBLE]: true;
  readonly id: ChapterId;
  readonly order: number;
  readonly title: string;
  readonly camp: string;
  readonly length: string | null;
  readonly roam: string | null;
  readonly honour: string | null;
  readonly isCurrent: boolean;
  readonly complete: boolean;
  /** Steps in this chapter not yet revealed (a count, never names). */
  readonly upcomingCount: number;
  /** Missables due in this chapter whose step is not yet revealed. */
  readonly hiddenMissables: number;
  /** The finale's id, only once the finale is visible. */
  readonly finale: NodeId | null;
  /** The point of no return's id, only once it is visible. */
  readonly pointOfNoReturn: NodeId | null;
  readonly auditNotes: readonly string[];
}

export interface SpoilerSafeView {
  readonly chapters: readonly VisibleChapter[];
  /** Visible nodes in route order. */
  readonly nodes: readonly VisibleNode[];
  readonly byId: ReadonlyMap<NodeId, VisibleNode>;
  readonly current: ChapterId | null;
  readonly nextMain: NodeId | null;
  /** How many chapters are still locked (a count, never names). */
  readonly lockedChapters: number;
  /**
   * How many steps the whole route has, and how many are done: counts only,
   * for the progress bar. Done steps outside the view still count, but are
   * never named.
   */
  readonly totalSteps: number;
  readonly doneSteps: number;
  readonly complete: boolean;
}

const VISIBLE_STATUSES: ReadonlySet<NodeStatus> = new Set(['done', 'available', 'missed']);

/**
 * The only way data leaves the engine. A node is copied out only when its
 * chapter is reached and it is done, available or missed. Locked chapters
 * contribute nothing but a count.
 */
export function createView(graph: Graph, state: CompanionState): SpoilerSafeView {
  const progress = evaluate(graph, state);
  const { status, reached } = progress;
  const nextMainNumber = progress.nextMain ? (graph.mainNumber.get(progress.nextMain) ?? null) : null;
  const finales = new Set(graph.finale.values());

  const nodes: VisibleNode[] = [];
  for (const id of graph.order) {
    const s = status.get(id) as NodeStatus;
    if (!VISIBLE_STATUSES.has(s)) continue;
    const n = graph.nodes.get(id) as NodeDef;
    nodes.push(
      Object.freeze({
        id: n.id,
        chapter: n.chapter,
        kind: n.kind,
        title: n.title,
        status: s as VisibleStatus,
        position: graph.position.get(id) ?? 0,
        number: graph.mainNumber.get(id) ?? null,
        isNextMain: id === progress.nextMain,
        isFinale: finales.has(id),
        wait: n.wait ?? null,
        value: n.value ?? null,
        valueNote: n.valueNote ?? null,
        collection: n.collection ?? null,
        keywords: n.keywords ?? [],
        missable: n.missable ? visibleMissable(graph, state, status, reached, n.missable, nextMainNumber) : null,
        decision:
          n.decision && s === 'done'
            ? { ...n.decision, recorded: ownValue(state.decisions, n.decision.id) ?? null }
            : null,
        ...remindersAndAvailability(state, n),
      }) as VisibleNode,
    );
  }
  const byId = new Map(nodes.map((n) => [n.id, n] as const));

  const chapters: VisibleChapter[] = [];
  for (const ch of graph.chapters) {
    if (!reached.has(ch.id)) continue;
    const ids = graph.byChapter.get(ch.id) ?? [];
    const fin = graph.finale.get(ch.id);
    const pnr = graph.pointOfNoReturn.get(ch.id);
    let hiddenMissables = 0;
    for (const n of graph.nodes.values()) {
      if (!n.missable || status.get(n.id) !== 'upcoming') continue;
      const due = graph.nodes.get(n.missable.before);
      if (due?.chapter === ch.id) hiddenMissables += 1;
    }
    chapters.push(
      Object.freeze({
        id: ch.id,
        order: ch.order,
        title: ch.title,
        camp: ch.camp,
        length: ch.length ?? null,
        roam: ch.roam ?? null,
        honour: ch.honour ?? null,
        isCurrent: ch.id === progress.current,
        complete: fin !== undefined && isDone(state, fin),
        upcomingCount: ids.filter((id) => status.get(id) === 'upcoming').length,
        hiddenMissables,
        finale: fin !== undefined && byId.has(fin) ? fin : null,
        pointOfNoReturn: pnr !== undefined && byId.has(pnr) ? pnr : null,
        auditNotes: ch.auditNotes ?? [],
      }) as VisibleChapter,
    );
  }

  return Object.freeze({
    chapters,
    nodes,
    byId,
    current: progress.current,
    nextMain: progress.nextMain,
    lockedChapters: graph.chapters.length - reached.size,
    totalSteps: graph.order.length,
    doneSteps: graph.order.reduce((n, id) => n + (status.get(id) === 'done' ? 1 : 0), 0),
    complete: progress.current === null,
  });
}

function visibleMissable(
  graph: Graph,
  state: CompanionState,
  status: ReadonlyMap<NodeId, NodeStatus>,
  reached: ReadonlySet<ChapterId>,
  m: MissableDef,
  nextMainNumber: number | null,
): VisibleMissable {
  const deadline = graph.nodes.get(m.before) as NodeDef;
  const deadlineReached = reached.has(deadline.chapter);
  const deadlineVisible = VISIBLE_STATUSES.has(status.get(deadline.id) as NodeStatus);
  let before: number | null = null;
  if (deadlineReached && !isDone(state, deadline.id) && nextMainNumber !== null) {
    const deadlineNumber = graph.mainNumber.get(deadline.id) ?? nextMainNumber;
    before = Math.max(0, deadlineNumber - nextMainNumber);
  }
  return {
    note: m.note,
    deadline: deadlineVisible ? deadline.id : null,
    storyMissionsBeforeDeadline: before,
    dueInChapter: deadlineReached ? deadline.chapter : null,
  };
}

function remindersAndAvailability(
  state: CompanionState,
  n: NodeDef,
): { reminders: readonly ActiveReminder[]; unavailable: boolean } {
  const reminders: ActiveReminder[] = [];
  for (const r of n.reminders ?? []) {
    const rec = ownValue(state.decisions, r.decision);
    if (!rec) continue;
    if (r.options && !r.options.includes(rec.option)) continue;
    reminders.push({ decision: r.decision, option: rec.option, text: r.text, unavailable: r.unavailable === true });
  }
  return { reminders, unavailable: reminders.some((r) => r.unavailable) };
}
