/**
 * A tiny three-chapter route that exercises every rule. Chapter C is the
 * "spoiler" chapter: none of its strings may ever leave the firewall early.
 */
import { buildGraph, type Graph } from '../graph';
import type { ChapterDef, NodeDef } from '../types';

export const TOY_CHAPTERS: readonly ChapterDef[] = [
  { id: 'A', order: 1, title: 'Chapter One', camp: 'First Camp', auditNotes: ['Camp chores end with this chapter.'] },
  { id: 'B', order: 2, title: 'Chapter Two', camp: 'Second Camp' },
  { id: 'C', order: 3, title: 'Chapter Three', camp: 'Hidden Camp' },
];

export const TOY_NODES: readonly NodeDef[] = [
  { id: 'a.m1', chapter: 'A', kind: 'main', title: 'Opening Ride', requires: [] },
  { id: 'a.side', chapter: 'A', kind: 'stranger', title: 'Lost Dog', requires: ['a.m1'] },
  {
    id: 'a.value',
    chapter: 'A',
    kind: 'camp',
    title: 'Fast Travel Map',
    requires: ['a.m1'],
    value: 'high',
    valueNote: 'Unlocks fast travel.',
  },
  {
    id: 'a.miss',
    chapter: 'A',
    kind: 'robbery',
    title: 'Barn Job',
    requires: ['a.m1'],
    missable: { before: 'a.m3', note: 'Only offered for a while.' },
  },
  {
    id: 'a.choice',
    chapter: 'A',
    kind: 'main',
    title: 'Crossroads',
    requires: ['a.m1'],
    decision: {
      id: 'toy-choice',
      prompt: 'Which road did you take?',
      options: [
        { id: 'left', label: 'Left' },
        { id: 'right', label: 'Right' },
      ],
    },
  },
  { id: 'a.m2', chapter: 'A', kind: 'main', title: 'Long Road', requires: ['a.choice'] },
  {
    id: 'a.echo',
    chapter: 'A',
    kind: 'bounty',
    title: 'Old Acquaintance',
    requires: ['a.choice'],
    reminders: [
      { decision: 'toy-choice', options: ['left'], text: 'You went left, so he is waiting for you.' },
      { decision: 'toy-choice', options: ['right'], text: 'You went right, so he never shows.', unavailable: true },
    ],
  },
  {
    id: 'a.late',
    chapter: 'A',
    kind: 'stranger',
    title: 'Late Visitor',
    requires: ['a.m2'],
    missable: { before: 'a.m3', note: 'Only offered for a while.' },
  },
  { id: 'a.m3', chapter: 'A', kind: 'main', title: 'Chapter One Finale', requires: ['a.m2'] },
  { id: 'b.m1', chapter: 'B', kind: 'main', title: 'New Camp', requires: ['a.m3'] },
  {
    id: 'b.miss',
    chapter: 'B',
    kind: 'stranger',
    title: 'Slow Burner',
    requires: ['b.m1'],
    missable: { before: 'c.m1', note: 'Cannot be finished later in the story.' },
  },
  { id: 'b.m2', chapter: 'B', kind: 'main', title: 'Chapter Two Finale', requires: ['b.m1'] },
  { id: 'c.m1', chapter: 'C', kind: 'main', title: 'Secret Finale Mission', requires: ['b.m2'] },
  { id: 'c.side', chapter: 'C', kind: 'stranger', title: 'Hidden Treasure', requires: ['c.m1'] },
];

export const toyGraph = (): Graph => buildGraph(TOY_CHAPTERS, TOY_NODES);

/** Strings that belong only to chapter C. */
export const TOY_SPOILERS = ['Secret Finale Mission', 'Hidden Treasure', 'Hidden Camp', 'Chapter Three', 'c.m1', 'c.side'];
