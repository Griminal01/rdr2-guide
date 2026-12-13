import type { VisibleNode } from '../engine/graph';
import { missableDetail } from '../engine/recommender';
import { accessibleName, kindLabel, NodeTitle, useReveal } from './reveal';
import { DecisionPicker } from './DecisionPicker';
import { useFocusTarget } from './focus';
import { nodePin, PinButton } from './pins';
import { Chip, struck, tickBox, TickMark } from './ui';
import { WhereToFindFold } from './whereToFind';

export interface StepActions {
  readonly setDone: (id: string, done: boolean) => void;
  readonly decide: (decision: string, option: string | null) => void;
}

export function TickButton({ node, actions }: { node: VisibleNode; actions: StepActions }) {
  const { isHidden } = useReveal();
  const done = node.status === 'done';
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={`${done ? 'Mark not done' : 'Mark done'}: ${accessibleName(node, isHidden(node))}`}
      onClick={() => actions.setDone(node.id, !done)}
      className={tickBox(done)}
    >
      {done && <TickMark />}
    </button>
  );
}

/**
 * One step of the route. `jumpable` makes the row a target for jumps from the
 * pinned strip and search (only the Route screen sets it, so one step never
 * has two targets).
 */
export function StepRow({ node, actions, jumpable = false }: { node: VisibleNode; actions: StepActions; jumpable?: boolean }) {
  const done = node.status === 'done';
  const missed = node.status === 'missed';
  const missable = missableDetail(node);
  const { isHidden } = useReveal();
  const ref = useFocusTarget<HTMLLIElement>('route', nodePin(node.id), jumpable);
  return (
    <li
      ref={jumpable ? ref : undefined}
      tabIndex={jumpable ? -1 : undefined}
      className="flex gap-3 border-b border-line/70 px-1 py-3 last:border-b-0"
    >
      <TickButton node={node} actions={actions} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-mute italic">
          {kindLabel(node)}
          {missed && <Chip tone="alert">Missed</Chip>}
          {node.value === 'high' && !done && <Chip tone="brass">High value</Chip>}
          {node.collection && !done && <Chip>Start now, finish later</Chip>}
        </span>
        <NodeTitle
          node={node}
          className={`${node.kind === 'main' ? 'text-[19px] font-semibold' : 'text-[17px] font-medium'} leading-snug ${
            done ? struck : missed ? 'text-mute' : ''
          }`}
        />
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
        <WhereToFindFold node={node} />
        {node.decision && <DecisionPicker decision={node.decision} decide={actions.decide} />}
      </div>
      <PinButton pinKey={nodePin(node.id)} label={accessibleName(node, isHidden(node))} />
    </li>
  );
}
