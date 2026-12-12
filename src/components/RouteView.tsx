import { useEffect, useState } from 'react';
import type { SpoilerSafeView, VisibleNode } from '../engine/graph';
import { keepNode } from '../state/filters';
import { ActiveFilters, useFilters } from './filtering';
import { useLastJump } from './focus';
import { nodePin } from './pins';
import { StepRow, type StepActions } from './StepRow';

/**
 * Every step reached so far, chapter by chapter. Search lives in the header's
 * sheet; its filters narrow this list. A step jumped to from the pinned strip
 * or a search result stays listed even if a filter would hide it.
 *
 * The finished steps at the top of each chapter, as they were when the screen
 * opened, are folded behind one button so what is left comes first. Steps
 * ticked while the screen is open stay where they are.
 */
export function RouteView({ view, actions }: { view: SpoilerSafeView; actions: StepActions }) {
  const { filters } = useFilters();
  const jumped = useLastJump('route', filters);
  const [openChapters, setOpenChapters] = useState<ReadonlySet<string>>(
    () => new Set(view.chapters.filter((c) => c.isCurrent).map((c) => c.id)),
  );

  const [folded] = useState<ReadonlySet<string>>(() => leadingDone(view.nodes));
  const [unfolded, setUnfolded] = useState<ReadonlySet<string>>(() => new Set());

  // A jump opens the chapter its step is in, and its fold if it is behind one.
  const target = jumped ? view.nodes.find((n) => nodePin(n.id) === jumped) : undefined;
  useEffect(() => {
    if (!target) return;
    setOpenChapters((s) => (s.has(target.chapter) ? s : new Set(s).add(target.chapter)));
    if (folded.has(target.id)) setUnfolded((s) => (s.has(target.chapter) ? s : new Set(s).add(target.chapter)));
  }, [target, folded]);

  const shown = view.nodes.filter((n) => keepNode(filters, n) || nodePin(n.id) === jumped);

  return (
    <div className="flex flex-col gap-2">
      <ActiveFilters hiddenCount={view.nodes.length - shown.length} />
      {view.chapters.map((ch) => {
        const all = shown.filter((n) => n.chapter === ch.id);
        const tucked = unfolded.has(ch.id) ? 0 : all.filter((n) => folded.has(n.id)).length;
        const steps = tucked > 0 ? all.filter((n) => !folded.has(n.id)) : all;
        const isOpen = openChapters.has(ch.id);
        return (
          <section key={ch.id} className="border-t border-line first:border-t-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() =>
                setOpenChapters((s) => {
                  const next = new Set(s);
                  if (isOpen) next.delete(ch.id);
                  else next.add(ch.id);
                  return next;
                })
              }
              className="tap flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="font-display text-[24px] leading-tight font-normal">{ch.title}</b>
                <span className="text-[15px] text-mute italic">Camp at {ch.camp}</span>
              </span>
              <span
                className={`shrink-0 rounded-[3px] border px-1.5 text-[14px] leading-6 font-semibold ${
                  ch.isCurrent ? 'border-brass text-brass' : ch.complete ? 'border-emerald-ink/70 text-emerald-ink' : 'border-edge text-mute'
                }`}
              >
                {ch.complete ? 'Done' : ch.isCurrent ? 'You are here' : 'In progress'}
              </span>
              <svg viewBox="0 0 12 12" className={`size-3 shrink-0 text-mute ${isOpen ? 'rotate-90' : ''}`} aria-hidden="true">
                <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            {isOpen && (
              <>
                {tucked > 0 && (
                  <div className="pb-1">
                    <button
                      type="button"
                      aria-expanded={false}
                      onClick={() => setUnfolded((s) => new Set(s).add(ch.id))}
                      className="tap flex w-full items-center gap-2 rounded-lg border border-dashed border-edge/60 px-3 text-left text-[15px] font-semibold text-paper"
                    >
                      <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
                        <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Show {tucked} finished {tucked === 1 ? 'step' : 'steps'}
                    </button>
                  </div>
                )}
                {steps.length > 0 ? (
                  <ol className="flex flex-col pb-2">
                    {steps.map((n) => (
                      <StepRow key={n.id} node={n} actions={actions} jumpable />
                    ))}
                  </ol>
                ) : tucked === 0 ? (
                  <p className="pb-3 text-[15px] text-mute">Nothing here matches your filters.</p>
                ) : null}
                {ch.upcomingCount > 0 && (
                  <p className="pb-4 text-[15px] text-mute italic">
                    {ch.upcomingCount} more {ch.upcomingCount === 1 ? 'step' : 'steps'} in this chapter unlock as you go.
                  </p>
                )}
              </>
            )}
          </section>
        );
      })}
      {view.lockedChapters > 0 && (
        <div className="mt-2 rounded-xl border border-dashed border-edge/60 p-4 text-mute">
          <b className="block text-[20px] font-semibold text-ink">Next chapter</b>
          Unlocks when you finish this chapter’s story missions. Nothing from it is shown or searchable until then.
        </div>
      )}
    </div>
  );
}

/** Per chapter, the run of finished steps before its first unfinished one (only runs of three or more). */
function leadingDone(nodes: readonly VisibleNode[]): ReadonlySet<string> {
  const out = new Set<string>();
  const byChapter = new Map<string, VisibleNode[]>();
  for (const n of nodes) byChapter.set(n.chapter, [...(byChapter.get(n.chapter) ?? []), n]);
  for (const steps of byChapter.values()) {
    const end = steps.findIndex((n) => n.status !== 'done');
    const run = end === -1 ? steps : steps.slice(0, end);
    if (run.length >= 3) for (const n of run) out.add(n.id);
  }
  return out;
}
