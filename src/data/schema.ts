import type { ChapterDef, DecisionDef, MissableDef, NodeId, NodeKind, ReminderDef } from '../engine/types';

export interface WaitStep {
  readonly v1?: string;
  readonly kind: 'wait';
  readonly text: string;
}

export interface NodeStep {
  readonly v1?: string;
  readonly kind: NodeKind;
  readonly id: NodeId;
  readonly title: string;
}

export type RouteStep = WaitStep | NodeStep;

export interface RouteChapter extends Omit<ChapterDef, 'pointOfNoReturn' | 'auditNotes'> {
  readonly steps: readonly RouteStep[];
}

/** Facts layered onto a route step. Every one needs a source comment. */
export interface NodeAnnotation {
  readonly value?: 'high';
  readonly valueNote?: string;
  /** See NodeDef.collection. */
  readonly collection?: string;
  readonly missable?: MissableDef;
  readonly decision?: DecisionDef;
  readonly reminders?: readonly ReminderDef[];
  readonly keywords?: readonly string[];
  /** Extra prerequisites beyond those the route order implies. */
  readonly requires?: readonly NodeId[];
}

export interface ChapterAnnotation {
  readonly pointOfNoReturn?: NodeId;
  readonly auditNotes?: readonly string[];
}

export interface CounterDef {
  readonly key: string;
  readonly label: string;
  readonly total: number;
}
