import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { VisibleNode } from '../engine/graph';
import { isChapterOpen, openGuides, type GuideChapterId, type ResolvedGuide, type ResolvedStep } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import type { ChecklistSection } from '../data/model';
import { spotXY, type Spot } from '../data/places';
import { useGuides } from '../state/useLazy';
import { useFocus } from './focus';
import { nodePin } from './pins';
import { useReveal } from './reveal';
import { Disclosure } from './ui';

/**
 * "Where to find it" on the Next and Route screens: the start of a step, from
 * the chapter guide, with a jump to its pin and to the full guide entry.
 *
 * Only open guides are loaded, and a step is only described once it is in the
 * spoiler-safe view and its title is showing, so this never says more than
 * the guide itself would.
 */
interface GuideStepRef {
  readonly chapter: GuideChapterId;
  readonly step: ResolvedStep;
  /** The whole guide the step is in, for its choices. */
  readonly guide: ResolvedGuide;
}

interface GuideSteps {
  readonly steps: ReadonlyMap<string, GuideStepRef>;
  readonly unlocked: Readonly<Record<string, number>>;
}

const GuideStepsContext = createContext<GuideSteps>({ steps: new Map(), unlocked: {} });

export function GuideStepsProvider({ unlocked, children }: { unlocked: Readonly<Record<string, number>>; children: ReactNode }) {
  const { guides } = useGuides(openGuides(unlocked), unlocked);
  const loaded = [...guides.keys()].join(',');
  const value = useMemo(() => {
    const steps = new Map<string, GuideStepRef>();
    for (const [chapter, guide] of guides) {
      for (const entry of guide.order) if (entry.type === 'step') steps.set(entry.node, { chapter, step: entry, guide });
    }
    return { steps, unlocked };
    // `guides` is rebuilt on every render; the set of loaded guides is what matters.
  }, [loaded, unlocked]);
  return <GuideStepsContext.Provider value={value}>{children}</GuideStepsContext.Provider>;
}

interface Found extends GuideStepRef {
  /** The checklist this step starts, when it is a collection and that list is open. */
  readonly list: ChecklistSection | null;
}

export function useGuideStep(node: VisibleNode): Found | null {
  const { steps, unlocked } = useContext(GuideStepsContext);
  const { isHidden } = useReveal();
  const ref = isHidden(node) ? undefined : steps.get(node.id);
  if (!ref) return null;
  const list = node.collection ? SECTIONS.find((s) => s.startedBy === node.id) : undefined;
  return { ...ref, list: list && isChapterOpen(unlocked, list.unlock) ? list : null };
}

export const linkClass = 'tap -ml-1 inline-flex items-center gap-1 self-start rounded-lg px-1 text-left text-[15px] font-semibold text-sky';

/** Centres the map on a spot and, given its pin key, opens that pin. */
export function MapLink({ spot, pinKey }: { spot: Spot; pinKey?: string }) {
  const { jump } = useFocus();
  return (
    <button
      type="button"
      onClick={() => jump({ view: 'map', ...spotXY(spot), ...(pinKey ? { key: pinKey } : {}) })}
      className={linkClass}
    >
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
        <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.4 4.5 8.5 4.5 8.5s4.5-5.1 4.5-8.5A4.5 4.5 0 0 0 8 1.5z" fill="currentColor" />
        <circle cx="8" cy="6" r="1.7" className="fill-bg" />
      </svg>
      Show on map
    </button>
  );
}

/** The key a checklist section answers to when something jumps to it. */
export const sectionKey = (id: string): string => `section:${id}`;

export const sectionCount = (section: ChecklistSection): number => section.groups.reduce((n, g) => n + g.items.length, 0);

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
export function StrangersHint() {
  return (
    <p className="text-[15px] text-mute">
      Strangers show as a white ? on the in-game map, often only once you’re close. No marker? Give it a day or two after
      the last part, or try another time of day.
    </p>
  );
}

function Where({ found, node }: { found: Found; node: VisibleNode }) {
  const { jump } = useFocus();
  const { step, chapter, list } = found;
  return (
    <>
      <p className="text-[15px] text-paper">{step.start.text}</p>
      {node.kind === 'stranger' && <StrangersHint />}
      <div className="flex flex-wrap gap-x-4">
        {step.start.spot && <MapLink spot={step.start.spot} pinKey={nodePin(node.id)} />}
        <button type="button" onClick={() => jump({ view: 'guide', chapter, key: nodePin(node.id) })} className={linkClass}>
          How to do it
        </button>
        {list && (
          <button
            type="button"
            onClick={() => jump({ view: 'complete', section: list.id, key: sectionKey(list.id) })}
            className={linkClass}
          >
            See all {sectionCount(list)} on the 100% tab
          </button>
        )}
      </div>
    </>
  );
}

/** Always open: for the one step the Next screen puts first. */
export function WhereToFind({ node }: { node: VisibleNode }) {
  const found = useGuideStep(node);
  if (!found) return null;
  return (
    <div className="mt-3 flex flex-col gap-1 border-t border-brass-deep/35 pt-3">
      <h3 className="text-[15px] font-semibold text-mute italic">Where to find it</h3>
      <Where found={found} node={node} />
    </div>
  );
}

/** Folded away: for rows in a list, where most steps don't need it yet. */
export function WhereToFindFold({ node }: { node: VisibleNode }) {
  const found = useGuideStep(node);
  const [open, setOpen] = useState(false);
  if (!found || node.status !== 'available') return null;
  return (
    <Disclosure label="Where to find it" open={open} onToggle={setOpen} className="mt-1">
      <Where found={found} node={node} />
    </Disclosure>
  );
}
