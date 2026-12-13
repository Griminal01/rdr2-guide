import { useId } from 'react';
import type { Recommendation, RecommendationReason } from '../engine/recommender';
import { homeChapter } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { DecisionPicker } from './DecisionPicker';
import { useFocusTarget } from './focus';
import { HowTo, useExpandOnFocus } from './GuideSteps';
import { Nearby } from './Nearby';
import { nodePin, PinButton } from './pins';
import { accessibleName, kindLabel, NodeTitle, useReveal } from './reveal';
import type { StepActions } from './StepRow';
import { btnPrimary, Disclosure, TickMark } from './ui';
import { MapLink, useGuideStep } from './whereToFind';

/** What the handbill announces, by why the step comes first. */
const HEADLINE: Readonly<Record<RecommendationReason, string>> = {
  missable: 'Before it’s gone',
  'high-value': 'Worth doing now',
  decision: 'Remember your choice',
  story: 'Next in the story',
  side: 'Free time',
};

/**
 * The one thing to do now, printed like a handbill: what kind of next it is
 * in wood type, the step itself (its name sealed if it is the next story
 * mission), why, where it starts and how to do it, and a full-width button to
 * tick it off (or, for a finished step, the choice to record).
 *
 * Where it starts and how to do it come from the step's open guide, and only
 * once its name is showing: where a step starts can give it away.
 */
export function Handbill({ rec, actions, companion }: { rec: Recommendation; actions: StepActions; companion: Companion }) {
  const headingId = useId();
  const { isHidden } = useReveal();
  const { node } = rec;
  const { view } = companion;
  const home = homeChapter(view);
  const key = nodePin(node.id);
  // On the home page the step is not listed under "Then", so the bill is where a jump to it lands.
  const ref = useFocusTarget<HTMLElement>('guide', key, node.chapter === home);
  const found = useGuideStep(node);
  const [howOpen, setHowOpen] = useExpandOnFocus(key, found !== null);
  const leftover = node.chapter === home ? null : (view.chapters.find((c) => c.id === node.chapter)?.title ?? null);
  const decision = node.status === 'done' ? node.decision : null;
  const name = accessibleName(node, isHidden(node));
  const missable = rec.reason === 'missable';
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={`bill-in rounded-xl border p-1 ${missable ? 'border-crimson' : 'border-brass-deep'} bg-card`}
    >
      <div className={`rounded-[9px] border px-4 pt-3 pb-4 ${missable ? 'border-crimson/45' : 'border-brass-deep/45'}`}>
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col pt-1">
            <p className="text-[15px] text-mute italic">{kindLabel(node)}</p>
            {leftover && <p className="text-[15px] text-mute italic">Left over from {leftover}</p>}
          </div>
          <PinButton pinKey={key} label={name} />
        </div>
        <h2 id={headingId} className={`mt-1 font-display text-[34px] leading-[1.05] ${missable ? 'text-crimson-ink' : 'text-brass'}`}>
          {node.collection && (rec.reason === 'side' || rec.reason === 'high-value') ? 'Start a collection' : HEADLINE[rec.reason]}
        </h2>
        <div className="mt-3 flex flex-col text-[22px] leading-snug break-words">
          <NodeTitle node={node} className="font-semibold text-ink" />
        </div>
        <p className="mt-2 text-paper">{rec.detail}</p>
        {rec.extras.map((e) => (
          <p key={e} className="mt-1 text-[15px] text-mute">
            {e}
          </p>
        ))}
        {found && (
          <div className="mt-3 flex flex-col gap-2 border-t border-brass-deep/35 pt-3">
            <h3 className="text-[15px] font-semibold text-mute italic">Where to find it</h3>
            <p className="text-[15px] text-paper">{found.step.start.text}</p>
            {found.step.start.spot && <MapLink spot={found.step.start.spot} pinKey={key} />}
            <Disclosure label="How to do it" open={howOpen} onToggle={setHowOpen}>
              <HowTo
                step={found.step}
                node={node}
                guide={found.guide}
                companion={companion}
                withoutStart
                picker={decision?.id ?? null}
              />
            </Disclosure>
            {found.step.start.spot && <Nearby key={node.id} origin={found.step.start.spot} companion={companion} />}
          </div>
        )}
        {decision ? (
          <DecisionPicker decision={decision} decide={actions.decide} />
        ) : (
          <button
            type="button"
            aria-pressed={false}
            aria-label={`Mark done: ${name}`}
            onClick={() => actions.setDone(node.id, true)}
            className={`${btnPrimary} mt-4 h-12 w-full text-[18px]`}
          >
            <TickMark />
            Mark done
          </button>
        )}
      </div>
    </section>
  );
}
