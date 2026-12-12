import { buildGraph } from '../engine/graph';
import type { MigrationContext } from '../engine/migrations';
import { CHAPTER_NOTES, NODE_NOTES } from './annotations';
import { compileRoute } from './compile';
import { ROUTE } from './route';
import type { CounterDef } from './schema';

export const { chapters: CHAPTERS, nodes: NODES } = compileRoute(ROUTE, NODE_NOTES, CHAPTER_NOTES);

/** Built once at start-up; `buildGraph` throws on any data mistake. */
export const GRAPH = buildGraph(CHAPTERS, NODES);

/** 100% collectible counters (totals are the game's full sets). */
export const COUNTERS: readonly CounterDef[] = [
  { key: 'cigarette-cards', label: 'Cigarette cards', total: 144 },
  { key: 'dinosaur-bones', label: 'Dinosaur bones', total: 30 },
  { key: 'rock-carvings', label: 'Rock carvings', total: 10 },
  { key: 'dreamcatchers', label: 'Dreamcatchers', total: 20 },
  { key: 'legendary-animals', label: 'Legendary animals', total: 16 },
  { key: 'legendary-fish', label: 'Legendary fish', total: 13 },
  { key: 'challenges', label: 'Challenges (9 sets of 10)', total: 90 },
];

export function migrationContext(now: number): MigrationContext {
  return {
    v1Aliases: GRAPH.v1Aliases,
    knownNodes: new Set(GRAPH.nodes.keys()),
    knownDecisions: new Set(GRAPH.decisions.keys()),
    now,
  };
}
