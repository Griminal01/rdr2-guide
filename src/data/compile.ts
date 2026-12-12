/**
 * Turns the ordered route into DAG nodes.
 *
 * Edges come from the route's own logic:
 *  - each story mission requires the previous story mission;
 *  - each side step requires the story mission before it (it sits in the
 *    free time that mission opens up);
 *  - parts of the same stranger chain require the previous part.
 * Annotations may add further prerequisites.
 */
import type { ChapterDef, NodeDef, NodeId } from '../engine/types';
import type { ChapterAnnotation, NodeAnnotation, RouteChapter } from './schema';

/** "The Mercies of Knowledge 2–3" and "… (finish)" share the key "The Mercies of Knowledge". */
export function seriesKey(title: string): string {
  return title
    .replace(/\s*\([^)]*\)\s*$/, '')
    .replace(/\s+\d+(?:[–-]\d+)?$/, '')
    .trim();
}

export function compileRoute(
  route: readonly RouteChapter[],
  nodeNotes: Readonly<Record<NodeId, NodeAnnotation>>,
  chapterNotes: Readonly<Record<string, ChapterAnnotation>>,
): { chapters: ChapterDef[]; nodes: NodeDef[] } {
  const chapters: ChapterDef[] = route.map(({ steps: _steps, ...meta }) => ({ ...meta, ...chapterNotes[meta.id] }));
  const nodes: NodeDef[] = [];
  const lastInSeries = new Map<string, NodeId>();
  let prevMain: NodeId | undefined;
  let pendingWait: string | undefined;

  for (const ch of route) {
    for (const step of ch.steps) {
      if (step.kind === 'wait') {
        pendingWait = pendingWait ? `${pendingWait}; ${step.text}` : step.text;
        continue;
      }
      const requires: NodeId[] = prevMain ? [prevMain] : [];
      if (step.kind === 'stranger') {
        const key = seriesKey(step.title);
        const prev = lastInSeries.get(key);
        if (prev && !requires.includes(prev)) requires.push(prev);
        lastInSeries.set(key, step.id);
      }
      const { requires: extra = [], ...note } = nodeNotes[step.id] ?? {};
      for (const r of extra) if (!requires.includes(r)) requires.push(r);
      nodes.push({
        id: step.id,
        chapter: ch.id,
        kind: step.kind,
        title: step.title,
        requires,
        ...(pendingWait !== undefined ? { wait: pendingWait } : {}),
        ...(step.v1 !== undefined ? { v1: step.v1 } : {}),
        ...note,
      });
      pendingWait = undefined;
      if (step.kind === 'main') prevMain = step.id;
    }
  }

  const known = new Set(nodes.map((n) => n.id));
  const strays = [
    ...Object.keys(nodeNotes).filter((id) => !known.has(id)),
    ...Object.keys(chapterNotes).filter((id) => !route.some((c) => c.id === id)),
  ];
  if (strays.length) throw new Error(`Annotations for unknown route entries: ${strays.join(', ')}`);
  return { chapters, nodes };
}
