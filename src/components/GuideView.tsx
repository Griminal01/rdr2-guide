import { useEffect, useState } from 'react';
import {
  GUIDE_CHAPTERS,
  gateLabel,
  lastOpenedGate,
  nextGate,
  openGuides,
  type GuideChapterId,
  type ResolvedGuide,
  type ResolvedStep,
} from '../data/chapters';
import { guideExtraId } from '../data/pinLayers';
import { pageEntries } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { useGuides } from '../state/useLazy';
import { useFocus } from './focus';
import { CompanionRow, ErrandRow, isChecked, RequestRow } from './GuideExtras';
import { GuideStep } from './GuideSteps';
import type { StepActions } from './StepRow';
import { btn, btnPrimary, Card, plural, SectionTitle } from './ui';

/**
 * The chapter guides. Chapter II is open from the start; every later part
 * sits behind a gate the player opens one at a time, and its module is not
 * even loaded until then. Inside an open guide the main firewall still holds:
 * a step the player has not reached shows only its kind ("Story mission 12")
 * until they tap to show it.
 */
export function GuideView({ companion, actions }: { companion: Companion; actions: StepActions }) {
  const { state, view } = companion;
  const open = openGuides(state.unlocked);
  const gate = nextGate(state.unlocked);
  const { guides, error } = useGuides(open, state.unlocked);
  const { focus } = useFocus();
  const last = open.at(-1) ?? 'c2';
  const [selected, setSelected] = useState<GuideChapterId | 'gate'>(
    () => open.find((id) => id === view.current) ?? last,
  );

  useEffect(() => {
    if (focus?.view === 'guide') setSelected(focus.chapter);
  }, [focus]);

  const current: GuideChapterId | 'gate' =
    selected === 'gate' ? (gate ? 'gate' : last) : open.includes(selected) ? selected : last;
  const lockedAfterGate = GUIDE_CHAPTERS.length - open.length - (gate ? 1 : 0);
  const guide = current === 'gate' ? undefined : guides.get(current);

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Guide chapters" className="flex flex-wrap gap-2">
        {open.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={current === id}
            onClick={() => setSelected(id)}
            className={`tap rounded-lg border px-3 text-[16px] font-semibold ${
              current === id ? 'border-brass bg-brass text-bg' : 'border-edge/70 text-ink'
            }`}
          >
            {gateLabel(id, true)}
          </button>
        ))}
        {gate && (
          <button
            type="button"
            aria-pressed={current === 'gate'}
            onClick={() => setSelected('gate')}
            className={`tap inline-flex items-center gap-2 rounded-lg border border-dashed px-3 text-[16px] font-semibold ${
              current === 'gate' ? 'border-brass bg-card-hi text-ink' : 'border-edge text-mute'
            }`}
          >
            <LockIcon />
            {gateLabel(gate, view.chapters.some((c) => c.id === gate))}
          </button>
        )}
      </nav>
      {lockedAfterGate > 0 && (
        <p className="-mt-2 text-sm text-mute">
          {plural(lockedAfterGate, 'more part')} of the guide stay locked until the one before {lockedAfterGate === 1 ? 'it is' : 'them are'} open.
        </p>
      )}

      {current === 'gate' && gate ? (
        <GateCard
          key={gate}
          gate={gate}
          reached={view.chapters.some((c) => c.id === gate)}
          onOpen={() => {
            companion.setGate(gate, true);
            setSelected(gate);
          }}
        />
      ) : error ? (
        <Card tone="alert">
          <p role="alert">The guide could not be loaded: {error}</p>
        </Card>
      ) : guide ? (
        <GuideBody
          key={guide.chapter}
          guide={guide}
          companion={companion}
          actions={actions}
          canLock={lastOpenedGate(state.unlocked) === guide.chapter}
          onLock={() => {
            companion.setGate(guide.chapter, false);
            setSelected('gate');
          }}
        />
      ) : (
        <Card>
          <p role="status" className="text-mute">
            Loading the guide…
          </p>
        </Card>
      )}
    </div>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
      <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function GateCard({ gate, reached, onOpen }: { gate: GuideChapterId; reached: boolean; onOpen: () => void }) {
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
            Open the guide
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

function GuideBody({
  guide,
  companion,
  actions,
  canLock,
  onLock,
}: {
  guide: ResolvedGuide;
  companion: Companion;
  actions: StepActions;
  canLock: boolean;
  onLock: () => void;
}) {
  const { state, view } = companion;
  const reached = view.chapters.some((c) => c.id === guide.chapter);
  const opened = Object.hasOwn(state.unlocked, guide.chapter);
  const steps = guide.order.filter((e): e is ResolvedStep => e.type === 'step');
  const done = steps.filter((s) => view.byId.get(s.node)?.status === 'done').length;
  const extras = [
    ...guide.order.flatMap((e) => (e.type === 'interlude' ? [guideExtraId(guide.chapter, 'interlude', e.id)] : [])),
    ...guide.companions.map((c) => guideExtraId(guide.chapter, 'companion', c.id)),
    ...guide.campRequests.map((r) => guideExtraId(guide.chapter, 'request', r.id)),
  ];
  const entries = pageEntries({ chapter: guide.chapter, view, guide, checks: state.checks, onHandbill: null });
  const extrasDone = extras.filter((id) => isChecked(state, id)).length;

  return (
    <>
      <Card>
        <h2 className="font-display text-[30px] leading-none">{guide.title}</h2>
        {(reached || opened) && guide.camp && <p className="mt-1 mb-3 text-mute italic">Camp at {guide.camp}</p>}
        <p className="text-paper">{guide.intro}</p>
        <p className="mt-3 text-[15px] text-mute">
          <b className="font-semibold text-ink tabular-nums">{done}</b> of {plural(steps.length, 'route step')} done,{' '}
          <b className="font-semibold text-ink tabular-nums">{extrasDone}</b> of {plural(extras.length, 'extra')} ticked
        </p>
        {!reached && (
          <p className="mt-2 text-sm text-paper">
            You have not reached this part yet. Step names stay hidden until you tap to show them.
          </p>
        )}
        {canLock && (
          <button type="button" className={`${btn} mt-3`} onClick={onLock}>
            Lock this part again
          </button>
        )}
      </Card>

      <section aria-label="Recommended order">
        <h2 className="mb-2 text-[24px] leading-tight font-semibold">Recommended order</h2>
        <ol className="flex flex-col gap-2">
          {entries.map((entry) =>
            entry.type === 'step' ? (
              <GuideStep key={entry.key} entry={entry} guide={guide} companion={companion} actions={actions} />
            ) : (
              <ErrandRow key={entry.key} entry={entry} companion={companion} />
            ),
          )}
        </ol>
      </section>

      {guide.companions.length > 0 && (
        <Card>
          <SectionTitle>With the gang</SectionTitle>
          <p className="-mt-2 mb-3 text-sm text-mute">Activities with companions. Most give camp morale, honour or loot.</p>
          <ul className="flex flex-col gap-3">
            {guide.companions.map((c) => (
              <CompanionRow key={c.id} activity={c} chapter={guide.chapter} companion={companion} />
            ))}
          </ul>
        </Card>
      )}

      {guide.campRequests.length > 0 && (
        <Card>
          <SectionTitle>Camp requests</SectionTitle>
          <ul className="flex flex-col gap-3">
            {guide.campRequests.map((r) => (
              <RequestRow key={r.id} request={r} chapter={guide.chapter} companion={companion} />
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
