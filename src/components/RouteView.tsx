import { useMemo, useState } from 'react';
import type { SpoilerSafeView } from '../engine/graph';
import { searchView } from '../engine/search';
import { useReveal } from './reveal';
import { StepRow, type StepActions } from './StepRow';
import { Card } from './ui';

export function RouteView({ view, actions }: { view: SpoilerSafeView; actions: StepActions }) {
  const [query, setQuery] = useState('');
  const { isHidden } = useReveal();
  const hiddenTitles = useMemo(() => new Set(view.nodes.filter(isHidden).map((n) => n.id)), [view, isHidden]);
  const results = query.trim() ? searchView(view, query, { hiddenTitles, limit: 30 }) : null;

  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-mute">Search what you have reached</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Mission, stranger, place…"
          enterKeyHint="search"
          className="tap rounded-xl border border-line bg-card px-4 text-base text-ink placeholder:text-mute"
        />
      </label>

      {results ? (
        <Card>
          <p className="mb-2 text-sm text-mute" role="status">
            {results.length === 0 ? 'Nothing you have reached matches that.' : `${results.length} found`}
          </p>
          <ol className="flex flex-col gap-1">
            {results.map((n) => (
              <StepRow key={n.id} node={n} actions={actions} />
            ))}
          </ol>
        </Card>
      ) : (
        <>
          {view.chapters.map((ch) => {
            const steps = view.nodes.filter((n) => n.chapter === ch.id);
            return (
              <details key={ch.id} open={ch.isCurrent} className="rounded-2xl border border-line bg-card">
                <summary className="tap flex flex-wrap items-baseline gap-x-3 px-4 py-3">
                  <b className="font-display text-xl font-normal">{ch.title}</b>
                  <span className="text-sm text-mute">{ch.camp}</span>
                  <em
                    className={`ml-auto text-sm font-bold not-italic ${
                      ch.isCurrent ? 'rounded-full bg-blood px-2 text-white' : 'text-sage'
                    }`}
                  >
                    {ch.complete ? 'Done' : ch.isCurrent ? 'You are here' : 'In progress'}
                  </em>
                </summary>
                <ol className="flex flex-col gap-1 px-2 pb-2">
                  {steps.map((n) => (
                    <StepRow key={n.id} node={n} actions={actions} />
                  ))}
                </ol>
                {ch.upcomingCount > 0 && (
                  <p className="px-4 pb-4 text-sm text-mute">
                    {ch.upcomingCount} more {ch.upcomingCount === 1 ? 'step' : 'steps'} in this chapter unlock as you go.
                  </p>
                )}
              </details>
            );
          })}
          {view.lockedChapters > 0 && (
            <div className="rounded-2xl border border-dashed border-line p-4 text-mute">
              <b className="block font-display text-xl font-normal text-ink">Next chapter</b>
              Unlocks when you finish this chapter’s story missions. Nothing from it is shown or searchable until then.
            </div>
          )}
        </>
      )}
    </div>
  );
}
