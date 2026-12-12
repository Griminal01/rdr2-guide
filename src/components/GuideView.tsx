import { useEffect, useState, type ReactNode } from 'react';
import type { VisibleNode } from '../engine/graph';
import { missableDetail } from '../engine/recommender';
import { KIND_LABEL, type CompanionState } from '../engine/types';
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
import type { CampRequest, CompanionActivity, GuideChoice, GuideReminder, Interlude } from '../data/chapters/types';
import { guideExtraId } from '../data/mapPins';
import { spotXY, type Spot } from '../data/places';
import type { Companion } from '../state/useCompanion';
import { useGuides } from '../state/useLazy';
import { isFocused, useFocus, useFocusTarget } from './focus';
import { useReveal } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { btn, btnPrimary, Card, CheckButton, Chip, Disclosure, plural, Seal, SectionTitle, slip, struck } from './ui';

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

const ownRecord = (state: CompanionState, id: string) =>
  Object.hasOwn(state.decisions, id) ? state.decisions[id] : undefined;

const isChecked = (state: CompanionState, id: string) => Object.hasOwn(state.checks, id);

function reminderActive(r: GuideReminder, state: CompanionState): boolean {
  const rec = ownRecord(state, r.choice);
  return rec !== undefined && (!r.options || r.options.includes(rec.option));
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
          {guide.order.map((entry) =>
            entry.type === 'step' ? (
              <GuideStepRow key={entry.node} step={entry} guide={guide} companion={companion} actions={actions} />
            ) : (
              <InterludeRow key={entry.id} entry={entry} chapter={guide.chapter} companion={companion} />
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

/** Opens a row when a jump lands on it. */
function useExpandOnFocus(key: string, enabled: boolean): [boolean, (open: boolean) => void] {
  const { focus } = useFocus();
  const [expanded, setExpanded] = useState(false);
  const focused = isFocused(focus, 'guide', key);
  useEffect(() => {
    if (focused && enabled) setExpanded(true);
  }, [focused, enabled]);
  return [expanded, setExpanded];
}

function GuideStepRow({
  step,
  guide,
  companion,
  actions,
}: {
  step: ResolvedStep;
  guide: ResolvedGuide;
  companion: Companion;
  actions: StepActions;
}) {
  const { state, view } = companion;
  const node = view.byId.get(step.node);
  const { isHidden, isRevealed, reveal } = useReveal();
  const hidden = node ? isHidden(node) : !isRevealed(step.node);
  const key = `node:${step.node}`;
  const ref = useFocusTarget<HTMLLIElement>('guide', key);
  const [expanded, setExpanded] = useExpandOnFocus(key, !hidden);
  const label = step.number !== null ? `${KIND_LABEL.main} ${step.number}` : KIND_LABEL[step.kind];
  const done = node?.status === 'done';
  const missable = node ? missableDetail(node) : null;
  const reminders = (step.reminders ?? []).filter((r) => reminderActive(r, state));

  return (
    <li
      ref={ref}
      tabIndex={-1}
      className="flex gap-3 border-b border-line/70 px-1 py-3 last:border-b-0"
    >
      {node ? <TickButton node={node} actions={actions} /> : <span className="size-11 shrink-0" aria-hidden="true" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-mute italic">
          {label}
          {node?.status === 'missed' && <Chip tone="alert">Missed</Chip>}
          {!node && <Chip>Not reached yet</Chip>}
          {node?.value === 'high' && !done && <Chip tone="brass">High value</Chip>}
        </span>
        {hidden ? (
          <button
            type="button"
            onClick={() => reveal(step.node)}
            className={slip}
          >
            <Seal />
            {step.kind === 'grave' ? 'Tap to show who' : 'Tap to show this step'}
          </button>
        ) : (
          <>
            <span
              className={`${step.kind === 'main' ? 'text-[19px] font-semibold' : 'text-[17px] font-medium'} leading-snug ${done ? struck : ''}`}
            >
              {step.kind === 'grave' ? 'Pay respects: ' : ''}
              {step.title}
            </span>
            {missable && <p className="text-[15px] font-semibold text-crimson-ink">{missable}</p>}
            {node?.reminders.map((r) => (
              <p key={r.decision + r.option} className="text-[15px] text-sky">
                {r.text}
              </p>
            ))}
            {reminders.map((r) => (
              <p key={r.choice + r.text} className="text-[15px] text-sky">
                {r.text}
              </p>
            ))}
            <Disclosure label="How to do it" open={expanded} onToggle={setExpanded}>
              <StepDetails step={step} node={node} guide={guide} companion={companion} />
            </Disclosure>
          </>
        )}
      </div>
    </li>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="text-[15px] text-paper">
      <h3 className="text-[15px] font-semibold text-mute italic">{label}</h3>
      {children}
    </div>
  );
}

function MapLink({ spot }: { spot: Spot }) {
  const { jump } = useFocus();
  return (
    <button
      type="button"
      onClick={() => jump({ view: 'map', ...spotXY(spot) })}
      className="tap -ml-1 inline-flex items-center gap-1 self-start rounded-lg px-1 text-sm font-semibold text-sky"
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
        <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.4 4.5 8.5 4.5 8.5s4.5-5.1 4.5-8.5A4.5 4.5 0 0 0 8 1.5z" fill="currentColor" />
        <circle cx="8" cy="6" r="1.7" fill="#0e0c0b" />
      </svg>
      Show on map
    </button>
  );
}

function StepDetails({
  step,
  node,
  guide,
  companion,
}: {
  step: ResolvedStep;
  node: VisibleNode | undefined;
  guide: ResolvedGuide;
  companion: Companion;
}) {
  const loot = step.loot ?? [];
  const missables = step.missables ?? [];
  const near = step.near ?? [];
  return (
    <>
      <Detail label="Start">
        <p>{step.start.text}</p>
        {step.start.spot && <MapLink spot={step.start.spot} />}
      </Detail>
      {step.giver && (
        <Detail label="Given by">
          <p>{step.giver}</p>
        </Detail>
      )}
      <Detail label="Tactics">
        <ul className="list-disc pl-5">
          {step.tactics.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
      </Detail>
      {(step.choices ?? []).map((c) => (
        <ChoiceBlock
          key={c.id}
          choice={c}
          node={step.node}
          done={node?.status === 'done'}
          engine={guide.choices.get(c.id)?.engine ?? false}
          companion={companion}
        />
      ))}
      {loot.length > 0 && (
        <Detail label="Loot">
          <ul className="list-disc pl-5">
            {loot.map((l, i) => (
              <li key={i}>
                <b className="font-semibold text-ink">{l.item}</b>: {l.where}{' '}
                {l.missable && <Chip tone="alert">Missable</Chip>}
              </li>
            ))}
          </ul>
        </Detail>
      )}
      {missables.length > 0 && (
        <div className="rounded-lg border border-crimson/80 bg-crimson/[0.07] p-3 text-[15px]">
          <h3 className="font-semibold text-crimson-ink">Gone for good if you skip it</h3>
          <ul className="list-disc pl-5 text-paper">
            {missables.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      {near.length > 0 && (
        <Detail label="While you’re near…">
          <ul className="flex flex-col gap-1">
            {near.map((n, i) => (
              <li key={i} className="flex flex-col">
                <span>{n.text}</span>
                {n.spot && <MapLink spot={n.spot} />}
              </li>
            ))}
          </ul>
        </Detail>
      )}
      {step.reward && (
        <Detail label="Reward">
          <p>{step.reward}</p>
        </Detail>
      )}
    </>
  );
}

/**
 * A choice inside a step. The advice stays behind a tap (it names what the
 * choice is about); logging appears only once the step is ticked, and goes
 * through the engine when the route itself tracks the choice.
 */
function ChoiceBlock({
  choice,
  node,
  done,
  engine,
  companion,
}: {
  choice: GuideChoice;
  node: string;
  done: boolean;
  engine: boolean;
  companion: Companion;
}) {
  const [advice, setAdvice] = useState(false);
  const recorded = ownRecord(companion.state, choice.id)?.option ?? null;
  const best = choice.options.find((o) => o.id === choice.best);
  const record = (option: string | null) => {
    if (engine) companion.decide(choice.id, option);
    else companion.choose({ id: choice.id, node, options: choice.options.map((o) => o.id) }, option);
  };

  return (
    <fieldset className="rounded-lg border border-line p-3">
      <legend className="px-1 text-[15px] font-semibold">{done ? choice.prompt : 'A choice in this step'}</legend>
      {advice ? (
        <div className="flex flex-col gap-1 text-[15px] text-paper">
          {!done && <p className="font-semibold text-ink">{choice.prompt}</p>}
          <p>
            <b className="text-sage">Best: {best?.label ?? choice.best}.</b> {choice.why}
          </p>
          <ul className="list-disc pl-5">
            {choice.options.map((o) => (
              <li key={o.id}>
                <b className="font-semibold text-ink">{o.label}</b>: {o.effect}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <button type="button" className={`${btn} text-[15px]`} onClick={() => setAdvice(true)}>
          Show the best choice
        </button>
      )}
      {done ? (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2">
            {choice.options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={recorded === o.id}
                onClick={() => record(recorded === o.id ? null : o.id)}
                className={`tap rounded-lg border px-3 text-[15px] font-semibold ${
                  recorded === o.id ? 'border-sky bg-sky text-bg' : 'border-edge/70'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-mute">
            {recorded ? 'Logged. Later steps will remind you where it matters.' : 'Tap what you chose to log it.'}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-mute">Tick the step once it is done to log what you chose.</p>
      )}
    </fieldset>
  );
}

function ExtraRow({
  checkId,
  label,
  kicker,
  title,
  done,
  onToggle,
  children,
  details,
  as: Tag = 'li',
  className = '',
}: {
  checkId: string;
  label: string;
  kicker: ReactNode;
  title: string;
  done: boolean;
  onToggle: () => void;
  children?: ReactNode;
  details: ReactNode;
  as?: 'li';
  className?: string;
}) {
  const ref = useFocusTarget<HTMLLIElement>('guide', checkId);
  const [expanded, setExpanded] = useExpandOnFocus(checkId, true);
  return (
    <Tag ref={ref} tabIndex={-1} className={`flex gap-3 ${className}`}>
      <CheckButton done={done} label={label} onToggle={onToggle} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className="text-[15px] italic">{kicker}</span>
        <span className={`text-[17px] leading-snug ${done ? struck : 'font-semibold'}`}>{title}</span>
        {children}
        <Disclosure label="Details" open={expanded} onToggle={setExpanded}>
          {details}
        </Disclosure>
      </div>
    </Tag>
  );
}

function InterludeRow({ entry, chapter, companion }: { entry: Interlude; chapter: GuideChapterId; companion: Companion }) {
  const id = guideExtraId(chapter, 'interlude', entry.id);
  const done = isChecked(companion.state, id);
  return (
    <ExtraRow
      checkId={id}
      label={`Stop and do this: ${entry.title}`}
      kicker={<span className="text-brass">Stop and do this</span>}
      title={entry.title}
      done={done}
      onToggle={() => companion.check(id, !done)}
      className="my-1 rounded-lg border border-dashed border-brass/60 bg-brass/[0.05] p-2"
      details={
        <>
          <ol className="list-decimal pl-5 text-[15px] text-paper">
            {entry.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {entry.spot && <MapLink spot={entry.spot} />}
        </>
      }
    >
      <p className="text-sm text-paper">{entry.why}</p>
    </ExtraRow>
  );
}

function CompanionRow({
  activity,
  chapter,
  companion,
}: {
  activity: CompanionActivity;
  chapter: GuideChapterId;
  companion: Companion;
}) {
  const id = guideExtraId(chapter, 'companion', activity.id);
  const done = isChecked(companion.state, id);
  return (
    <ExtraRow
      checkId={id}
      label={`${activity.companion}: ${activity.title}`}
      kicker={<span className="text-sky">With {activity.companion}</span>}
      title={activity.title}
      done={done}
      onToggle={() => companion.check(id, !done)}
      details={
        <>
          <Detail label="How">
            <p>{activity.how}</p>
          </Detail>
          {activity.reward && (
            <Detail label="Reward">
              <p>{activity.reward}</p>
            </Detail>
          )}
          {activity.spot && <MapLink spot={activity.spot} />}
        </>
      }
    >
      <p className="text-sm text-mute">When: {activity.when}</p>
      {activity.missable && !done && <p className="text-sm font-semibold text-crimson-ink">Missable: {activity.missable}</p>}
    </ExtraRow>
  );
}

function RequestRow({ request, chapter, companion }: { request: CampRequest; chapter: GuideChapterId; companion: Companion }) {
  const id = guideExtraId(chapter, 'request', request.id);
  const done = isChecked(companion.state, id);
  return (
    <ExtraRow
      checkId={id}
      label={`${request.who}: ${request.request}`}
      kicker={<span className="text-sky">{request.who} asks</span>}
      title={request.request}
      done={done}
      onToggle={() => companion.check(id, !done)}
      details={
        <>
          <Detail label="How">
            <p>{request.how}</p>
          </Detail>
          <Detail label="Reward">
            <p>{request.reward}</p>
          </Detail>
        </>
      }
    >
      {request.missable && !done && <p className="text-sm font-semibold text-crimson-ink">Missable: {request.missable}</p>}
    </ExtraRow>
  );
}
