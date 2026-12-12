import { createContext, useContext } from 'react';
import { KIND_LABEL } from '../engine/types';
import { activeFilterCount, NO_FILTERS, type Filters } from '../state/filters';
import { btnGhost } from './ui';

export interface FiltersApi {
  readonly filters: Filters;
  readonly setFilters: (f: Filters) => void;
  /** Opens the search and filter sheet. */
  readonly openSheet: () => void;
}

export const FiltersContext = createContext<FiltersApi>({ filters: NO_FILTERS, setFilters: () => {}, openSheet: () => {} });

export const useFilters = (): FiltersApi => useContext(FiltersContext);

/** Says, on a filtered screen, that something is hidden, and how to undo it. */
export function ActiveFilters({ hiddenCount }: { hiddenCount: number }) {
  const { filters, setFilters, openSheet } = useFilters();
  if (activeFilterCount(filters) === 0) return null;
  const parts = [
    filters.hideDone ? 'finished hidden' : null,
    filters.missableOnly ? 'missables only' : null,
    filters.kinds.length > 0 ? filters.kinds.map((k) => KIND_LABEL[k]).join(', ') : null,
  ].filter((p): p is string => p !== null);
  return (
    <div className="flex flex-wrap items-center gap-x-2 rounded-2xl border border-brass/50 bg-card px-3 py-1" role="status">
      <span className="min-w-0 flex-1 py-2 text-sm break-words">
        <b className="font-semibold text-brass">Filtered:</b> {parts.join(' · ')}
        {hiddenCount > 0 && <span className="text-mute"> ({hiddenCount} hidden)</span>}
      </span>
      <button type="button" className={`${btnGhost} text-sm`} onClick={openSheet}>
        Edit
      </button>
      <button type="button" className={`${btnGhost} text-sm text-brass`} onClick={() => setFilters(NO_FILTERS)}>
        Clear
      </button>
    </div>
  );
}
