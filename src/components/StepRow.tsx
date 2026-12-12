import type { VisibleNode } from '../engine/graph';
import { missableDetail } from '../engine/recommender';
import { accessibleName, kindLabel, NodeTitle, useReveal } from './reveal';
import { DecisionPicker } from './DecisionPicker';
import { useFocusTarget } from './focus';
import { nodePin, PinButton } from './pins';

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
      className={`tap relative flex size-11 shrink-0 items-center justify-center self-start rounded-xl border-2 ${
        done ? 'border-emerald bg-emerald' : 'border-[#5b524c] bg-transparent'
      }`}
    >
      {done && (
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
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
      className={`flex gap-3 rounded-xl p-2 ${node.kind === 'main' ? 'bg-card-hi' : ''}`}
    >
      <TickButton node={node} actions={actions} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xs font-bold tracking-wide text-mute uppercase">
          {kindLabel(node)}
          {missed && <span className="ml-2 text-crimson-ink">Missed</span>}
          {node.value === 'high' && !done && <span className="ml-2 text-brass">High value</span>}
        </span>
        <NodeTitle
          node={node}
          className={done ? 'text-mute line-through decoration-[#6d6058]' : missed ? 'text-mute' : 'font-medium'}
        />
        {node.wait && node.status === 'available' && <p className="text-sm text-mute">Before it: {node.wait}</p>}
        {missable && <p className="text-sm font-semibold text-crimson-ink">{missable}</p>}
        {node.missable && !done && <p className="text-sm text-mute">{node.missable.note}</p>}
        {node.valueNote && !done && <p className="text-sm text-[#e4d6ad]">{node.valueNote}</p>}
        {node.reminders.map((r) => (
          <p key={r.decision + r.option} className="text-sm text-sky">
            {r.text}
          </p>
        ))}
        {node.decision && <DecisionPicker decision={node.decision} decide={actions.decide} />}
      </div>
      <PinButton pinKey={nodePin(node.id)} label={accessibleName(node, isHidden(node))} />
    </li>
  );
}
