import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { VisibleNode } from '../engine/graph';
import { isChapterOpen, openGuides, type ResolvedGuide, type ResolvedStep } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import type { ChecklistSection } from '../data/model';
import { spotXY, type Spot } from '../data/places';
import { useGuides } from '../state/useLazy';
import { useFocus } from './focus';
import { useReveal } from './reveal';

/**
 * Which open chapter guide describes a step, for the handbill's "Where to
 * find it" and a step's "See all N in Checklists", plus the "Show on map" link
 * and the key a checklist section answers to when something jumps to it.
 *
 * Only open guides are loaded, and a step is only described once it is in the
 * spoiler-safe view and its title is showing, so this never says more than
 * the guide itself would.
 */
interface GuideStepRef {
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
    for (const guide of guides.values()) {
      for (const entry of guide.order) if (entry.type === 'step') steps.set(entry.node, { step: entry, guide });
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
