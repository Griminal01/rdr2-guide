import { useMemo, useRef, useState } from 'react';
import { isChapterOpen } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import type { ChecklistItem, ChecklistSection, StoryChapter } from '../data/model';
import { normalise, searchView } from '../engine/search';
import { KIND_LABEL, NODE_KINDS, type NodeKind } from '../engine/types';
import { activeFilterCount, NO_FILTERS } from '../state/filters';
import type { Companion } from '../state/useCompanion';
import { useFilters } from './filtering';
import type { FocusRequest } from './focus';
import { nodePin } from './pins';
import { accessibleName, kindLabel, useReveal } from './reveal';
import { btn, btnPrimary } from './ui';
import { Sheet } from './Sheet';

const KIND_PLURAL: Readonly<Record<NodeKind, string>> = {
  main: 'Story missions',
  stranger: 'Strangers',
  robbery: 'Robberies',
  bounty: 'Bounties',
  grave: 'Graves',
  visit: 'Visits',
  camp: 'Camp',
};

interface Hit {
  readonly key: string;
  readonly kind: string;
  readonly label: string;
  readonly request: FocusRequest;
}

const ITEMS: readonly { item: ChecklistItem; section: ChecklistSection; text: string }[] = SECTIONS.flatMap((section) =>
  section.groups.flatMap((g) => g.items.map((item) => ({ item, section, text: normalise(`${item.name} ${section.title}`) }))),
);

/**
 * Search and filters in one sheet. Search covers the spoiler-safe view (via
 * `searchView`, which never sees the graph) and checklist entries whose part
 * of the guide is open; hidden names are never matched or shown. Filters
 * narrow the Guide's steps and the checklists.
 */
export function FilterSheet({
  companion,
  onPick,
  onClose,
}: {
  companion: Companion;
  onPick: (request: FocusRequest) => void;
  onClose: () => void;
}) {
  const { view, state } = companion;
  const { filters, setFilters } = useFilters();
  const { isHidden } = useReveal();
  const [query, setQuery] = useState('');
  const searchBox = useRef<HTMLInputElement>(null);
  const hiddenTitles = useMemo(() => new Set(view.nodes.filter(isHidden).map((n) => n.id)), [view, isHidden]);

  const hits = useMemo((): Hit[] | null => {
    const q = normalise(query);
    if (!q) return null;
    const steps = searchView(view, query, { hiddenTitles, limit: 20 }).map(
      (n): Hit => ({
        key: `node:${n.id}`,
        kind: kindLabel(n),
        label: accessibleName(n, isHidden(n)),
        request: { view: 'guide', chapter: n.chapter as StoryChapter, key: nodePin(n.id) },
      }),
    );
    const tokens = q.split(' ');
    const entries = ITEMS.filter(
      ({ item, section, text }) =>
        isChapterOpen(state.unlocked, section.unlock) &&
        isChapterOpen(state.unlocked, item.unlock) &&
        tokens.every((t) => text.includes(t)),
    )
      .slice(0, 20)
      .map(
        ({ item, section }): Hit => ({
          key: `check:${item.id}`,
          kind: section.id === 'challenges' ? 'Challenge' : section.title,
          label: item.name,
          request:
            section.id === 'challenges'
              ? { view: 'challenges', key: item.id }
              : { view: 'complete', section: section.id, key: item.id },
        }),
      );
    return [...steps, ...entries].slice(0, 30);
  }, [query, view, hiddenTitles, isHidden, state.unlocked]);

  const toggleKind = (kind: NodeKind) =>
    setFilters({
      ...filters,
      kinds: filters.kinds.includes(kind) ? filters.kinds.filter((k) => k !== kind) : [...filters.kinds, kind],
    });

  const chip = (on: boolean) =>
    `tap inline-flex items-center rounded-lg border px-3 text-[15px] font-semibold ${
      on ? 'border-brass bg-brass/15 text-brass' : 'border-line text-mute'
    }`;

  return (
    <Sheet title="Search and filter" onClose={onClose} initialFocus={searchBox}>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-mute">Search what you have reached</span>
        <input
          ref={searchBox}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Mission, stranger, card, challenge…"
          enterKeyHint="search"
          className="tap rounded-lg border border-edge/70 bg-bg px-4 text-[17px] text-ink placeholder:text-mute"
        />
      </label>

      {hits && (
        <div className="mt-3">
          <p className="mb-2 text-sm text-mute" role="status">
            {hits.length === 0 ? 'Nothing you have reached matches that.' : `${hits.length} found`}
          </p>
          <ul className="flex flex-col gap-2">
            {hits.map((h) => (
              <li key={h.key}>
                <button
                  type="button"
                  onClick={() => onPick(h.request)}
                  className="tap flex w-full flex-col justify-center rounded-lg border border-line bg-card-hi px-3 py-1.5 text-left"
                >
                  <span className="text-[14px] text-mute italic">{h.kind}</span>
                  <span className="font-semibold break-words">{h.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <fieldset className="mt-5 border-t border-line pt-4">
        <legend className="sr-only">Filters</legend>
        <h3 className="text-[22px] leading-tight font-semibold">Filters</h3>
        <p className="mb-3 text-sm text-mute">Narrow the Guide’s steps and the checklists.</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={filters.hideDone}
            onClick={() => setFilters({ ...filters, hideDone: !filters.hideDone })}
            className={chip(filters.hideDone)}
          >
            Hide finished
          </button>
          <button
            type="button"
            aria-pressed={filters.missableOnly}
            onClick={() => setFilters({ ...filters, missableOnly: !filters.missableOnly })}
            className={chip(filters.missableOnly)}
          >
            Missables only
          </button>
        </div>
        <h4 className="mt-4 mb-2 text-[16px] font-semibold text-paper">Route steps</h4>
        <div className="flex flex-wrap gap-2">
          {NODE_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={filters.kinds.includes(k)}
              aria-label={`Only ${KIND_PLURAL[k].toLowerCase()}`}
              onClick={() => toggleKind(k)}
              className={chip(filters.kinds.includes(k))}
            >
              {KIND_PLURAL[k]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-mute">
          With no step kind chosen, every kind shows. {KIND_LABEL.grave}s keep their names hidden until tapped.
        </p>
      </fieldset>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={() => onClose()}>
          Done
        </button>
        <button
          type="button"
          className={btn}
          disabled={activeFilterCount(filters) === 0}
          onClick={() => setFilters(NO_FILTERS)}
        >
          Clear filters
        </button>
      </div>
    </Sheet>
  );
}
