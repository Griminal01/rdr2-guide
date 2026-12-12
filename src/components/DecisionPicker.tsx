import type { VisibleDecision } from '../engine/graph';

/** Records a choice. Only ever rendered for a mission that is already done. */
export function DecisionPicker({
  decision,
  decide,
}: {
  decision: VisibleDecision;
  decide: (decision: string, option: string | null) => void;
}) {
  const chosen = decision.recorded?.option ?? null;
  return (
    <fieldset className="mt-2 rounded-lg border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{decision.prompt}</legend>
      <div className="flex flex-wrap gap-2">
        {decision.options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={chosen === o.id}
            onClick={() => decide(decision.id, chosen === o.id ? null : o.id)}
            className={`tap rounded-lg border px-3 text-[15px] font-semibold ${
              chosen === o.id ? 'border-sky bg-sky text-bg' : 'border-line bg-card'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-mute">
        {chosen ? 'Remembered. Later steps will remind you where it matters.' : 'Tap what you chose so later reminders fit your game.'}
      </p>
    </fieldset>
  );
}
