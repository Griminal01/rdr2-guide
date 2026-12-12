/**
 * Search over the spoiler-safe view only. There is deliberately no function
 * here that accepts a `Graph`: locked content cannot be searched because the
 * index is built from what the firewall has already revealed.
 */
import type { NodeId } from './types';
import { KIND_LABEL } from './types';
import type { SpoilerSafeView, VisibleNode } from './graph';

/** Lower-cases, strips accents (Hernández → hernandez) and punctuation. */
export function normalise(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export interface SearchOptions {
  /** Nodes whose title the player has not chosen to see (e.g. graves). */
  readonly hiddenTitles?: ReadonlySet<NodeId>;
  readonly limit?: number;
}

export function searchView(view: SpoilerSafeView, query: string, options: SearchOptions = {}): VisibleNode[] {
  const q = normalise(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const chapterText = new Map(view.chapters.map((c) => [c.id, normalise(`${c.title} ${c.camp}`)] as const));

  const hits: { node: VisibleNode; rank: number }[] = [];
  for (const node of view.nodes) {
    const titleHidden = options.hiddenTitles?.has(node.id) ?? false;
    const title = titleHidden ? '' : normalise(node.title);
    const rest = normalise(`${KIND_LABEL[node.kind]} ${node.keywords.join(' ')} ${chapterText.get(node.chapter) ?? ''}`);
    const haystack = `${title} ${rest}`;
    if (!tokens.every((t) => haystack.includes(t))) continue;
    const rank = title.startsWith(q) ? 0 : tokens.every((t) => title.includes(t)) ? 1 : 2;
    hits.push({ node, rank });
  }
  hits.sort((a, b) => a.rank - b.rank || a.node.position - b.node.position);
  const nodes = hits.map((h) => h.node);
  return options.limit === undefined ? nodes : nodes.slice(0, options.limit);
}
