import { useEffect, useState, type ReactNode } from 'react';
import type { ResolvedGuide, ResolvedStep } from '../data/chapters';
import type { GuideChoice, GuideReminder } from '../data/chapters/types';
import type { ChecklistSection } from '../data/model';
import type { VisibleNode } from '../engine/graph';
import { missableDetail } from '../engine/recommender';
import { KIND_LABEL, type CompanionState } from '../engine/types';
import type { StepEntry } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { DecisionPicker } from './DecisionPicker';
import { isFocused, useFocus, useFocusTarget } from './focus';
import { nodePin, PinButton } from './pins';
import { accessibleName, kindLabel, useReveal } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { btn, Chip, Disclosure, Seal, slip, struck } from './ui';
import { linkClass, MapLink, sectionKey, useGuideStep } from './whereToFind';

const ownRecord = (state: CompanionState, id: string) =>
  Object.hasOwn(state.decisions, id) ? state.decisions[id] : undefined;

function reminderActive(r: GuideReminder, state: CompanionState): boolean {
  const rec = ownRecord(state, r.choice);
  return rec !== undefined && (!r.options || r.options.includes(rec.option));
}

/**
 * The one step row: the tick, kind and stamps, the title (or its sealed slip),
 * what to know before and about it, reminders, "How to do it" when the chapter's
 * guide is open, the decision picker and the pin. A step outside the
 * spoiler-safe view carries only its kind and number until the player taps to
 * show it: neither its title nor any guide detail is rendered before that.
 */
export function GuideStep({
  entry,
  guide,
  companion,
  actions,
}: {
  entry: StepEntry;
  /** The chapter's resolved guide, when open: needed for choices. */
  guide: ResolvedGuide | undefined;
  companion: Companion;
  actions: StepActions;
}) {
  const { state } = companion;
  const { node, guide: step } = entry;
  const { isHidden, isRevealed, reveal } = useReveal();
  const hidden = node ? isHidden(node) : !isRevealed(entry.id);
  const ref = useFocusTarget<HTMLLIElement>('guide', entry.key);
  const [expanded, setExpanded] = useExpandOnFocus(entry.key, !hidden);
  const kind = node?.kind ?? step?.kind ?? 'main';
  const label = node ? kindLabel(node) : step ? (step.number !== null ? `${KIND_LABEL.main} ${step.number}` : KIND_LABEL[step.kind]) : '';
  const title = node?.title ?? step?.title ?? '';
  const { done } = entry;
  const missed = node?.status === 'missed';
  const missable = node ? missableDetail(node) : null;
  const reminders = (step?.reminders ?? []).filter((r) => reminderActive(r, state));

  return (
    <li ref={ref} tabIndex={-1} className="flex gap-3 border-b border-line/70 px-1 py-3 last:border-b-0">
      {node ? <TickButton node={node} actions={actions} /> : <span className="size-11 shrink-0" aria-hidden="true" />}
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-mute italic">
          {label}
          {missed && <Chip tone="alert">Missed</Chip>}
          {!node && <Chip>Not reached yet</Chip>}
          {node?.value === 'high' && !done && <Chip tone="brass">High value</Chip>}
          {node?.collection && !done && <Chip>Start now, finish later</Chip>}
        </span>
        {hidden ? (
          <button type="button" onClick={() => reveal(entry.id)} className={slip}>
            <Seal />
            {kind === 'grave' ? 'Tap to show who' : node ? 'Tap to show mission name' : 'Tap to show this step'}
          </button>
        ) : (
          <span
            className={`${kind === 'main' ? 'text-[19px] font-semibold' : 'text-[17px] font-medium'} leading-snug ${
              done ? struck : missed ? 'text-mute' : ''
            }`}
          >
            {kind === 'grave' ? 'Pay respects: ' : ''}
            {title}
          </span>
        )}
        {/* The view's own fields stay under a sealed title; a step outside the view shows nothing. */}
        {node && (
          <>
            {node.wait && node.status === 'available' && <p className="text-[15px] text-mute">Before it: {node.wait}</p>}
            {missable && <p className="text-[15px] font-semibold text-crimson-ink">{missable}</p>}
            {node.missable && !done && <p className="text-[15px] text-mute">{node.missable.note}</p>}
            {node.valueNote && !done && <p className="text-[15px] text-paper">{node.valueNote}</p>}
            {node.collection && !done && <p className="text-[15px] text-paper">{node.collection}</p>}
            {node.reminders.map((r) => (
              <p key={r.decision + r.option} className="text-[15px] text-sky">
                {r.text}
              </p>
            ))}
          </>
        )}
        {!hidden && (
          <>
            {reminders.map((r) => (
              <p key={r.choice + r.text} className="text-[15px] text-sky">
                {r.text}
              </p>
            ))}
            {step && guide && (
              <Disclosure label="How to do it" open={expanded} onToggle={setExpanded}>
                <HowTo step={step} node={node} guide={guide} companion={companion} picker={node?.decision?.id ?? null} />
              </Disclosure>
            )}
          </>
        )}
        {node?.decision && <DecisionPicker decision={node.decision} decide={actions.decide} />}
      </div>
      {node && <PinButton pinKey={nodePin(node.id)} label={accessibleName(node, hidden)} />}
    </li>
  );
}

const sectionCount = (section: ChecklistSection): number => section.groups.reduce((n, g) => n + g.items.length, 0);

/** "See all N in Checklists", for a step that starts a collection whose list is open. */
function CollectionLink({ node }: { node: VisibleNode }) {
  const { jump } = useFocus();
  const list = useGuideStep(node)?.list;
  if (!list) return null;
  return (
    <button
      type="button"
      onClick={() => jump({ view: 'complete', section: list.id, key: sectionKey(list.id) })}
      className={linkClass}
    >
      See all {sectionCount(list)} in Checklists
    </button>
  );
}

/**
 * What to say about a stranger's map marker.
 * White "?" icons, two player sources:
 *   https://www.reddit.com/r/RDR2/comments/omw726/can_u_see_side_missions_on_the_map/
 *   https://steamcommunity.com/app/1174180/discussions/0/600790523214676291/
 * medium confidence: "only once you're close" from one forum thread:
 *   https://gtaforums.com/topic/919855-is-my-game-supposed-to-be-so-empty/
 * Follow-ups 24-48 hours later, some only by day or by night:
 *   https://www.powerpyx.com/red-dead-redemption-2-all-stranger-locations-map/
 */
function StrangersHint() {
  return (
    <p className="text-[15px] text-mute">
      Strangers show as a white ? on the in-game map, often only once you’re close. No marker? Give it a day or two after
      the last part, or try another time of day.
    </p>
  );
}

/** Opens a row when a jump lands on it. */
export function useExpandOnFocus(key: string, enabled: boolean): [boolean, (open: boolean) => void] {
  const { focus } = useFocus();
  const [expanded, setExpanded] = useState(false);
  const focused = isFocused(focus, 'guide', key);
  useEffect(() => {
    if (focused && enabled) setExpanded(true);
  }, [focused, enabled]);
  return [expanded, setExpanded];
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="text-[15px] text-paper">
      <h3 className="text-[15px] font-semibold text-mute italic">{label}</h3>
      {children}
    </div>
  );
}

/**
 * A choice inside a step. The advice stays behind a tap (it names what the
 * choice is about); logging appears only once the step is ticked, and goes
 * through the engine when the route itself tracks the choice. When the row or
 * handbill already shows the engine's picker for it, only the advice is here:
 * one choice, one set of buttons.
 */
function ChoiceBlock({
  choice,
  node,
  done,
  engine,
  pickedElsewhere,
  companion,
}: {
  choice: GuideChoice;
  node: string;
  done: boolean;
  engine: boolean;
  /** The engine's picker for this choice is already beside the fold. */
  pickedElsewhere: boolean;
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
      {done && engine && pickedElsewhere ? null : done ? (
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

export function HowTo({
  step,
  node,
  guide,
  companion,
  withoutStart = false,
  picker,
}: {
  step: ResolvedStep;
  node: VisibleNode | undefined;
  guide: ResolvedGuide;
  companion: Companion;
  /** Leave out the start line and its map link (the handbill shows them itself). */
  withoutStart?: boolean;
  /** The engine decision whose picker the row or handbill already shows, if any. */
  picker: string | null;
}) {
  const loot = step.loot ?? [];
  const missables = step.missables ?? [];
  const near = step.near ?? [];
  return (
    <>
      {!withoutStart && (
        <Detail label="Start">
          <p>{step.start.text}</p>
          {step.start.spot && <MapLink spot={step.start.spot} pinKey={nodePin(step.node)} />}
        </Detail>
      )}
      {step.kind === 'stranger' && <StrangersHint />}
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
          pickedElsewhere={picker === c.id}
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
      {node && <CollectionLink node={node} />}
    </>
  );
}
