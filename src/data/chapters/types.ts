/**
 * Shape of a chapter guide (`src/data/chapters/<chapter>.ts`). Each guide is
 * its own lazily loaded chunk: nothing from a gated chapter reaches the page,
 * or even the browser's parsed code, until the player opens its gate.
 *
 * A guide never repeats titles: steps point at route nodes by id and take
 * their names from the route, so there is one source of truth (and official
 * titles keep Rockstar's spelling without tripping the spelling check).
 */
import type { NodeId } from '../../engine/types';
import type { Spot } from '../places';

export const GUIDE_CHAPTERS = ['c2', 'c3', 'c4', 'c5', 'c6', 'e1', 'e2'] as const;
export type GuideChapterId = (typeof GUIDE_CHAPTERS)[number];

export interface GuideChoiceOption {
  /** kebab-case, unique within the choice. */
  readonly id: string;
  /** Short and imperative: "Spare him", "Take the money". */
  readonly label: string;
  /** What it changes for you: honour, money, loot, later availability. */
  readonly effect: string;
}

/**
 * A choice made during a step. The player logs it once the step is ticked;
 * it is saved in their state and drives reminders on later steps.
 */
export interface GuideChoice {
  /**
   * Unique across every guide, kebab-case. If it equals an engine decision id
   * (see src/data/annotations.ts), its options must match that decision's.
   */
  readonly id: string;
  /** Asked after the step: "Did you …?" */
  readonly prompt: string;
  readonly options: readonly GuideChoiceOption[];
  /** The option this guide recommends. */
  readonly best: string;
  /** Why, in one or two sentences. Consequences yes; later story events no. */
  readonly why: string;
}

/** A note on a later step that depends on an earlier logged choice. */
export interface GuideReminder {
  /** A GuideChoice id from this or an earlier guide, or an engine decision id. */
  readonly choice: string;
  /** Only these options trigger it; omit to trigger on any logged option. */
  readonly options?: readonly string[];
  readonly text: string;
}

export interface LootNote {
  readonly item: string;
  readonly where: string;
  /** Gone for good if not taken during this step. */
  readonly missable?: true;
}

/** "While you're near…": something worth doing on the way to or from a step. */
export interface NearNote {
  readonly text: string;
  readonly spot?: Spot;
}

export interface StepGuide {
  readonly type: 'step';
  /** Route node id. Every node of the chapter appears exactly once, in route order. */
  readonly node: NodeId;
  readonly start: { readonly text: string; readonly spot?: Spot };
  /** Who gives the step, if anyone. */
  readonly giver?: string;
  /** One to six short, practical bullets. */
  readonly tactics: readonly string[];
  readonly choices?: readonly GuideChoice[];
  readonly loot?: readonly LootNote[];
  /** Things lost for good if you do not act during or before this step. */
  readonly missables?: readonly string[];
  readonly near?: readonly NearNote[];
  readonly reminders?: readonly GuideReminder[];
  /** Notable rewards or unlocks, briefly. */
  readonly reward?: string;
}

/** "Stop & do this": a detour, interleaved where it fits best in the order. */
export interface Interlude {
  readonly type: 'interlude';
  /** kebab-case, unique within the guide. */
  readonly id: string;
  /** Imperative, without the "Stop & do this" prefix: "Buy a varmint rifle". */
  readonly title: string;
  readonly why: string;
  readonly steps: readonly string[];
  readonly spot?: Spot;
}

export interface CompanionActivity {
  /** kebab-case, unique within the guide. */
  readonly id: string;
  readonly companion: string;
  readonly title: string;
  /** When it becomes available, without naming later story missions. */
  readonly when: string;
  readonly how: string;
  readonly reward?: string;
  readonly spot?: Spot;
  /** How it can be lost for good, if it can. */
  readonly missable?: string;
}

export interface CampRequest {
  /** kebab-case, unique within the guide. */
  readonly id: string;
  readonly who: string;
  /** The item or favour asked for. */
  readonly request: string;
  /** Where and how to get it. */
  readonly how: string;
  readonly reward: string;
  readonly missable?: string;
}

export type GuideEntry = StepGuide | Interlude;

export interface ChapterGuide {
  readonly chapter: GuideChapterId;
  /** Overview: priorities for the chapter, two to four sentences. */
  readonly intro: string;
  /** Recommended order: every route step of the chapter, with interludes between. */
  readonly order: readonly GuideEntry[];
  readonly companions: readonly CompanionActivity[];
  readonly campRequests: readonly CampRequest[];
}
