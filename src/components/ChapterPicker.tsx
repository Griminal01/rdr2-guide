import { useId, useState } from 'react';
import {
  GUIDE_CHAPTERS,
  gateLabel,
  lastOpenedGate,
  nextGate,
  openGuides,
  type GuideChapterId,
} from '../data/chapters';
import { STORY_CHAPTERS, type StoryChapter } from '../data/model';
import type { Companion } from '../state/useCompanion';
import { btn, btnPrimary, Card, Disclosure, plural, SectionTitle } from './ui';

/** A page of the Guide: one chapter, or the next gate the player has not reached. */
export type Page = StoryChapter | 'gate';

export const isStoryChapter = (id: string): id is StoryChapter => (STORY_CHAPTERS as readonly string[]).includes(id);
export const isGuideChapter = (id: string): id is GuideChapterId => (GUIDE_CHAPTERS as readonly string[]).includes(id);

export function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
      <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** A stamp follows the chapter title directly, so it never begins with I or V. */
type Stamp = 'You are here' | 'Done' | 'Under way';

const STAMP: Readonly<Record<Stamp, string>> = {
  'You are here': 'border-brass text-brass',
  Done: 'border-emerald-ink/70 text-emerald-ink',
  'Under way': 'border-edge text-mute',
};

/**
 * One chapter's chip. Its name is the chapter's title alone; the stamp is its
 * description, so "Chapter I" is still found by that name.
 */
function ChapterChip({
  title,
  pressed,
  locked,
  stamp,
  onPick,
}: {
  title: string;
  pressed: boolean;
  locked: boolean;
  stamp: Stamp | null;
  onPick: () => void;
}) {
  const stampId = useId();
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-describedby={stamp ? stampId : undefined}
      onClick={onPick}
      className={`tap inline-flex items-center gap-2 rounded-lg border px-3 text-[16px] font-semibold ${
        pressed ? 'border-brass bg-brass text-bg' : 'border-edge/70 text-ink'
      }`}
    >
      {locked && <LockIcon />}
      {title}
      {stamp && (
        <span
          id={stampId}
          aria-hidden="true"
          className={`rounded-[3px] border px-1.5 text-[13px] leading-5 font-semibold ${pressed ? 'border-bg/60 text-bg' : STAMP[stamp]}`}
        >
          {stamp}
        </span>
      )}
    </button>
  );
}

/**
 * "Other chapters": a chip for every chapter reached (a padlock on one whose
 * guide is still gated), every guide opened ahead of the story, and the next
 * gate as a dashed "Next part" while it is not reached. Below them, how many
 * parts stay locked, and "Lock this part again" on the most recently opened.
 */
export function ChapterPicker({ companion, page, onPick }: { companion: Companion; page: Page; onPick: (page: Page) => void }) {
  const { state, view } = companion;
  const [open, setOpen] = useState(false);
  const guides = openGuides(state.unlocked);
  const gate = nextGate(state.unlocked);
  const reached = (id: string) => view.chapters.some((c) => c.id === id);
  const ahead = guides.filter((id) => !reached(id));
  const lockedAfterGate = GUIDE_CHAPTERS.length - guides.length - (gate ? 1 : 0);
  const last = lastOpenedGate(state.unlocked);

  return (
    <Card>
      <Disclosure label="Other chapters" open={open} onToggle={setOpen}>
        <nav aria-label="Guide chapters" className="flex flex-wrap gap-2">
          {view.chapters.map((c) =>
            isStoryChapter(c.id) ? (
              <ChapterChip
                key={c.id}
                title={c.title}
                pressed={page === c.id}
                locked={isGuideChapter(c.id) && !guides.includes(c.id)}
                stamp={c.complete ? 'Done' : c.isCurrent ? 'You are here' : 'Under way'}
                onPick={() => onPick(c.id as StoryChapter)}
              />
            ) : null,
          )}
          {ahead.map((id) => (
            <ChapterChip key={id} title={gateLabel(id, true)} pressed={page === id} locked={false} stamp={null} onPick={() => onPick(id)} />
          ))}
          {gate && !reached(gate) && (
            <button
              type="button"
              aria-pressed={page === 'gate'}
              onClick={() => onPick('gate')}
              className={`tap inline-flex items-center gap-2 rounded-lg border border-dashed px-3 text-[16px] font-semibold ${
                page === 'gate' ? 'border-brass bg-card-hi text-ink' : 'border-edge text-mute'
              }`}
            >
              <LockIcon />
              {gateLabel(gate, false)}
            </button>
          )}
        </nav>
        {lockedAfterGate > 0 && (
          <p className="text-sm text-mute">
            {plural(lockedAfterGate, 'more part')} of the guide stay locked until the one before{' '}
            {lockedAfterGate === 1 ? 'it is' : 'them are'} open.
          </p>
        )}
        {last !== null && last === page && (
          <button type="button" className={`${btn} self-start`} onClick={() => companion.setGate(last, false)}>
            Lock this part again
          </button>
        )}
      </Disclosure>
    </Card>
  );
}

/**
 * A gate. Reached, it opens with one tap (and, given `upToHere`, opens every
 * closed gate before it too: all of them reached). Not reached, it asks first.
 */
export function GateCard({
  gate,
  reached,
  onOpen,
  upToHere = false,
}: {
  gate: GuideChapterId;
  reached: boolean;
  onOpen: () => void;
  /** The tap opens the closed gates before this one as well. */
  upToHere?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Card tone="alert">
      <SectionTitle>{reached ? `${gateLabel(gate, true)} is locked` : 'The next part is locked'}</SectionTitle>
      <p className="text-[15px] text-paper">
        This part of the guide stays locked so nothing in it can spoil your game. Opening it shows its mission names, tips,
        choices, detours and map pins.
      </p>
      {reached ? (
        <>
          <p className="mt-3 text-[15px] font-semibold text-sage">Your progress shows you have reached it.</p>
          <button type="button" className={`${btnPrimary} mt-2`} onClick={onOpen}>
            {upToHere ? 'Open the guide up to here' : 'Open the guide'}
          </button>
        </>
      ) : confirming ? (
        <div className="mt-3 rounded-lg border border-crimson/80 bg-crimson/[0.07] p-3">
          <p className="font-semibold text-crimson-ink">
            Your progress does not reach this part yet. Opening it now will show story details you have not seen. Open it
            anyway?
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={onOpen}>
              Yes, open it
            </button>
            <button type="button" className={btn} onClick={() => setConfirming(false)}>
              Keep it locked
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className={`${btn} mt-3`} onClick={() => setConfirming(true)}>
          Open the guide…
        </button>
      )}
      <p className="mt-3 text-sm text-mute">Parts open in order. You can lock the most recent one again at any time.</p>
    </Card>
  );
}
