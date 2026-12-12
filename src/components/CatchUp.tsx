import { useId, useState } from 'react';
import type { SpoilerSafeView } from '../engine/graph';
import type { Companion } from '../state/useCompanion';
import { btn, btnPrimary, plural } from './ui';

/**
 * The parts of the story a player could catch up to: every part after the one
 * they are in. Worked out from counts in the view only (reached chapters and
 * locked ones), so a later part is only ever a number, never a title.
 */
export function catchUpParts(view: SpoilerSafeView): number[] {
  const current = view.chapters.find((c) => c.isCurrent);
  if (!current || view.complete) return [];
  const total = view.chapters.length + view.lockedChapters;
  return Array.from({ length: total - current.order }, (_, i) => current.order + 1 + i);
}

const chip = (on: boolean) =>
  `tap inline-flex items-center justify-center rounded-lg border px-3 text-[16px] font-semibold ${
    on ? 'border-brass bg-brass/15 text-brass' : 'border-line text-mute'
  }`;

/**
 * "Already playing?": ticks the story missions of every part before the one
 * the player says they are in, so they don't have to tick a whole save's
 * worth of steps one by one. Parts are numbers; the result is a count.
 */
export function CatchUp({ companion, headingLevel = 3 }: { companion: Companion; headingLevel?: 2 | 3 }) {
  const { view } = companion;
  const headingId = useId();
  const sideId = useId();
  const [part, setPart] = useState<number | null>(null);
  const [sideSteps, setSideSteps] = useState(false);
  const [done, setDone] = useState<{ part: number; from: number; sideSteps: boolean } | null>(null);
  const parts = catchUpParts(view);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  if (done) {
    const ticked = view.doneSteps - done.from;
    return (
      <section aria-labelledby={headingId}>
        <Heading id={headingId} className="mb-2 text-[22px] leading-tight font-semibold">
          Caught up
        </Heading>
        <div className="rounded-xl border border-emerald/70 p-3 text-[15px]" role="status">
          <p className="font-semibold text-emerald-ink">
            {plural(ticked, 'step')} ticked. You are at the start of part {done.part}, and its guide is open.
          </p>
          {!done.sideSteps && (
            <p className="mt-1 text-mute">
              Side steps you did earlier are still unticked: tick them on the Route screen, or leave them for later.
            </p>
          )}
          <button
            type="button"
            className={`${btn} mt-2`}
            onClick={() => {
              if (companion.undoCatchUp()) setDone(null);
            }}
          >
            Undo the catch-up
          </button>
        </div>
      </section>
    );
  }

  if (parts.length === 0) return null;

  return (
    <section aria-labelledby={headingId}>
      <Heading id={headingId} className="mb-2 text-[22px] leading-tight font-semibold">
        Already playing?
      </Heading>
      <p className="text-[15px] text-paper">
        Pick the part of the story you are in now, and every story mission before it is ticked for you. Part numbers
        follow the game’s chapter numbers.
      </p>
      <div role="group" aria-label="The part you are in now" className="mt-3 flex flex-wrap gap-2">
        {parts.map((p) => (
          <button key={p} type="button" aria-pressed={part === p} onClick={() => setPart(part === p ? null : p)} className={chip(part === p)}>
            Part {p}
          </button>
        ))}
      </div>
      <label htmlFor={sideId} className="tap mt-3 flex items-center gap-3 text-[15px]">
        <input
          id={sideId}
          type="checkbox"
          checked={sideSteps}
          onChange={(e) => setSideSteps(e.target.checked)}
          className="size-5 shrink-0 accent-brass"
        />
        Also tick every side step before it (strangers, robberies, bounties and the rest)
      </label>
      <p className="mt-2 text-sm text-mute">
        It opens the guide up to that part too. Nothing after it is shown, and you can undo it straight away.
      </p>
      <button
        type="button"
        className={`${btnPrimary} mt-3 disabled:opacity-50`}
        disabled={part === null}
        onClick={() => {
          if (part === null) return;
          setDone({ part, from: view.doneSteps, sideSteps });
          companion.catchUp(part, sideSteps);
        }}
      >
        {part === null ? 'Pick a part first' : `Catch up to part ${part}`}
      </button>
    </section>
  );
}
