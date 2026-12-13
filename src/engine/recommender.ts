/**
 * "Recommended Next" scoring and the Pre-Finale Missables Audit.
 *
 * Both work only on the spoiler-safe view, so neither can rank, count by name
 * or describe anything the firewall has not revealed.
 *
 * Priority (strict tiers, highest first):
 *   1. Missable deadlines            (lost within the reached chapters)
 *   2. Unlocked high-value interludes
 *   3. Decision reminders            (record a choice, or act on one)
 *   4. Next story mission
 *   5. Other optional free-time tasks
 * Scores within a tier never reach the next tier's base, so ordering between
 * tiers is absolute; within a tier, urgency then route order decide.
 */
import type { ChapterId } from './types';
import type { SpoilerSafeView, VisibleNode } from './graph';

export type RecommendationReason = 'missable' | 'high-value' | 'decision' | 'story' | 'side';

export const TIER_BASE: Readonly<Record<RecommendationReason, number>> = Object.freeze({
  missable: 4000,
  'high-value': 3000,
  decision: 2000,
  story: 1000,
  side: 0,
});

/** Intra-tier bonuses stay below this, so a tier can never overtake the one above it. */
export const TIER_SPAN = 1000;

export interface Recommendation {
  readonly node: VisibleNode;
  readonly reason: RecommendationReason;
  readonly score: number;
  /** One spoiler-safe line explaining the ranking. */
  readonly detail: string;
  /** Further spoiler-safe notes (a reminder, a later deadline, …). */
  readonly extras: readonly string[];
}

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

export function missableDetail(node: VisibleNode): string | null {
  const m = node.missable;
  if (!m || node.status !== 'available') return null;
  const k = m.storyMissionsBeforeDeadline;
  if (k === null) return 'Missable later in the story.';
  if (k === 0) return 'Missable: do this before your next story mission.';
  return `Missable: ${plural(k, 'more story mission')} before it is lost.`;
}

function score(node: VisibleNode): Omit<Recommendation, 'node'> | null {
  if (node.status === 'missed' || node.unavailable) return null;
  const extras: string[] = [];

  if (node.status === 'done') {
    // A done node only earns a place if its choice still needs recording.
    if (node.decision && !node.decision.recorded) {
      return {
        reason: 'decision',
        score: TIER_BASE.decision + 200,
        detail: 'Record the choice you made here so later reminders stay accurate.',
        extras,
      };
    }
    return null;
  }

  const m = node.missable;
  const reminder = node.reminders[0];
  for (const r of node.reminders.slice(1)) extras.push(r.text);

  if (m && m.storyMissionsBeforeDeadline !== null) {
    const urgency = Math.max(0, 900 - m.storyMissionsBeforeDeadline * 100);
    if (reminder) extras.unshift(reminder.text);
    if (m.note) extras.push(m.note);
    return { reason: 'missable', score: TIER_BASE.missable + urgency, detail: missableDetail(node) as string, extras };
  }
  if (m) extras.push('Missable later in the story.');

  if (node.value === 'high') {
    if (node.collection) extras.unshift(node.collection);
    if (reminder) extras.unshift(reminder.text);
    return {
      reason: 'high-value',
      score: TIER_BASE['high-value'] + (m ? 100 : 0),
      detail: node.valueNote ?? 'High-value side activity.',
      extras,
    };
  }
  if (reminder) {
    return { reason: 'decision', score: TIER_BASE.decision + 100, detail: reminder.text, extras };
  }
  if (node.kind === 'main') {
    return {
      reason: 'story',
      score: TIER_BASE.story + (node.isNextMain ? 10 : 0),
      detail: node.wait ? `${node.wait}, then play it.` : 'Your next story mission.',
      extras,
    };
  }
  return {
    reason: 'side',
    score: TIER_BASE.side + (m ? 50 : 0),
    detail:
      node.collection ??
      (node.wait ? `Optional free-time task (${node.wait.toLowerCase()}).` : 'Optional free-time task.'),
    extras,
  };
}

export function recommend(view: SpoilerSafeView, options: { limit?: number } = {}): Recommendation[] {
  const out: Recommendation[] = [];
  for (const node of view.nodes) {
    const s = score(node);
    if (s) out.push({ node, ...s });
  }
  out.sort((a, b) => b.score - a.score || a.node.position - b.node.position);
  return options.limit === undefined ? out : out.slice(0, options.limit);
}

// ---------------------------------------------------------------------------
// Pre-Finale Missables Audit
// ---------------------------------------------------------------------------

/**
 * - `in-progress`: the point of no return is still more than one mission away.
 * - `pre-finale`: the point of no return is your next story mission. Last call.
 * - `committed`: past the point of no return; the chapter is finishing.
 * - `complete`: the chapter's finale is done.
 */
export type AuditPhase = 'in-progress' | 'pre-finale' | 'committed' | 'complete';

export interface ChapterAudit {
  readonly chapter: ChapterId;
  readonly title: string;
  /** The point of no return, once the firewall reveals it. */
  readonly pointOfNoReturn: VisibleNode | null;
  readonly phase: AuditPhase;
  /** Missables due in this chapter that you can still do. */
  readonly outstanding: readonly VisibleNode[];
  /** Missables due in this chapter that are already lost. */
  readonly missed: readonly VisibleNode[];
  /** Missables due in this chapter not revealed yet: a count, never names. */
  readonly hiddenMissables: number;
  /** Choices made in this chapter that you have not recorded. */
  readonly unrecordedDecisions: readonly VisibleNode[];
  /** Chapter-wide checks from the data (camp activities, trophies…). */
  readonly notes: readonly string[];
  /** True when nothing is outstanding, hidden or unrecorded. */
  readonly clear: boolean;
}

export function auditChapter(view: SpoilerSafeView, chapter: ChapterId): ChapterAudit | null {
  const ch = view.chapters.find((c) => c.id === chapter);
  if (!ch) return null;
  const pnr = ch.pointOfNoReturn ? (view.byId.get(ch.pointOfNoReturn) ?? null) : null;
  const dueHere = view.nodes.filter((n) => n.missable?.dueInChapter === chapter && !n.unavailable);
  const outstanding = dueHere.filter((n) => n.status === 'available');
  const missed = dueHere.filter((n) => n.status === 'missed');
  const unrecordedDecisions = view.nodes.filter(
    (n) => n.chapter === chapter && n.decision !== null && n.decision.recorded === null,
  );
  let phase: AuditPhase = 'in-progress';
  if (ch.complete) phase = 'complete';
  else if (pnr?.isNextMain) phase = 'pre-finale';
  else if (pnr?.status === 'done') phase = 'committed';
  return {
    chapter,
    title: ch.title,
    pointOfNoReturn: pnr,
    phase,
    outstanding,
    missed,
    hiddenMissables: ch.hiddenMissables,
    unrecordedDecisions,
    notes: ch.auditNotes,
    clear: outstanding.length === 0 && ch.hiddenMissables === 0 && unrecordedDecisions.length === 0,
  };
}

/** Audits every reached chapter, current chapter first, then story order. */
export function auditAll(view: SpoilerSafeView): ChapterAudit[] {
  const audits = view.chapters.map((c) => auditChapter(view, c.id)).filter((a): a is ChapterAudit => a !== null);
  return audits.sort((a, b) => Number(b.chapter === view.current) - Number(a.chapter === view.current));
}

/**
 * The automated check: returns the current chapter's audit as soon as its
 * point of no return is the next story mission, otherwise null.
 */
export function preFinaleAudit(view: SpoilerSafeView): ChapterAudit | null {
  if (!view.current) return null;
  const audit = auditChapter(view, view.current);
  return audit?.phase === 'pre-finale' ? audit : null;
}
