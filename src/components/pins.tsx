import { createContext, useContext } from 'react';
import { isChapterOpen } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import type { ChecklistItem, ChecklistSection, StoryChapter } from '../data/model';
import type { SpoilerSafeView, VisibleNode } from '../engine/graph';
import type { CompanionState } from '../engine/types';
import { MAX_PINS, type PinKey } from '../state/uiPrefs';
import { useFocus, type FocusRequest } from './focus';
import { accessibleName, kindLabel, useReveal } from './reveal';

/**
 * Pinned active goals: up to three steps or checklist entries the player wants
 * in reach from every tab. Keys stay in memory; the strip renders names from
 * the spoiler-safe view (or a checklist entry whose part is open), and a
 * pinned step whose name is hidden shows its kind only ("Story mission 7").
 */
export interface PinsApi {
  readonly pins: readonly PinKey[];
  readonly toggle: (key: PinKey) => void;
}

export const PinsContext = createContext<PinsApi>({ pins: [], toggle: () => {} });

const usePins = (): PinsApi => useContext(PinsContext);

const CHECK_INDEX: ReadonlyMap<string, { item: ChecklistItem; section: ChecklistSection }> = new Map(
  SECTIONS.flatMap((section) => section.groups.flatMap((g) => g.items.map((item) => [item.id, { item, section }] as const))),
);

export interface ResolvedPin {
  readonly key: PinKey;
  readonly kind: string;
  /** Safe to render: a hidden step's name is replaced by its kind. */
  readonly label: string;
  readonly done: boolean;
  readonly request: FocusRequest;
}

/**
 * Turns pin keys into rows the player may see. A pin that points outside the
 * view (a step no longer reached, an entry whose part was locked again) is
 * counted, never named.
 */
function resolvePins(
  pins: readonly PinKey[],
  view: SpoilerSafeView,
  state: CompanionState,
  isHidden: (node: VisibleNode) => boolean,
): { shown: ResolvedPin[]; hidden: number } {
  const shown: ResolvedPin[] = [];
  let hidden = 0;
  for (const key of pins) {
    const [type, ...rest] = key.split(':');
    const id = rest.join(':');
    if (type === 'node') {
      const node = view.byId.get(id);
      if (!node) {
        hidden += 1;
        continue;
      }
      shown.push({
        key,
        kind: kindLabel(node),
        label: accessibleName(node, isHidden(node)),
        done: node.status === 'done',
        request: { view: 'guide', chapter: node.chapter as StoryChapter, key },
      });
    } else {
      const entry = CHECK_INDEX.get(id);
      if (!entry || !isChapterOpen(state.unlocked, entry.section.unlock) || !isChapterOpen(state.unlocked, entry.item.unlock)) {
        hidden += 1;
        continue;
      }
      const challenge = entry.section.id === 'challenges';
      shown.push({
        key,
        kind: challenge ? 'Challenge' : entry.section.title,
        label: entry.item.name,
        done: Object.hasOwn(state.checks, id),
        request: challenge
          ? { view: 'challenges', key: id }
          : { view: 'complete', section: entry.section.id, key: id },
      });
    }
  }
  return { shown, hidden };
}

function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        d="M9 3h6l-1 6 4 4v2h-5v6l-1 1-1-1v-6H6v-2l4-4z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Pins or unpins one goal. Refuses a fourth pin, and says why in its name. */
export function PinButton({ pinKey, label }: { pinKey: PinKey; label: string }) {
  const { pins, toggle } = usePins();
  const pinned = pins.includes(pinKey);
  const full = !pinned && pins.length >= MAX_PINS;
  return (
    <button
      type="button"
      aria-pressed={pinned}
      disabled={full}
      aria-label={pinned ? `Unpin goal: ${label}` : full ? `Pin goal: ${label} (all ${MAX_PINS} pins in use)` : `Pin goal: ${label}`}
      onClick={() => toggle(pinKey)}
      className={`tap flex size-11 shrink-0 items-center justify-center self-start rounded-xl disabled:opacity-35 ${
        pinned ? 'bg-brass/15 text-brass' : 'text-mute'
      }`}
    >
      <PinIcon filled={pinned} />
    </button>
  );
}

/** Pinned keys for a step and a checklist entry. */
export const nodePin = (id: string): PinKey => `node:${id}`;
export const checkPin = (id: string): PinKey => `check:${id}`;

/**
 * The collapsible strip in the sticky header. Tapping a goal jumps to it on
 * its own tab (a step: its row in the Guide), scrolls it into view and makes
 * it glow.
 */
export function PinnedStrip({
  view,
  state,
  open,
  onOpen,
}: {
  view: SpoilerSafeView;
  state: CompanionState;
  open: boolean;
  onOpen: (open: boolean) => void;
}) {
  const { pins, toggle } = usePins();
  const { isHidden } = useReveal();
  const { jump } = useFocus();
  const { shown, hidden } = resolvePins(pins, view, state, isHidden);
  const active = shown.filter((p) => !p.done).length;

  return (
    <div className="border-t border-line/70">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onOpen(!open)}
        className="tap flex w-full items-center gap-2 rounded-lg px-1 text-left text-[15px] font-semibold text-ink"
      >
        <span className="text-brass">
          <PinIcon filled={pins.length > 0} />
        </span>
        <span className="flex-1">Pinned goals</span>
        <span className="tabular-nums text-mute">
          {pins.length === 0 ? 'None yet' : active === 0 ? 'All done' : `${active} to do`}
        </span>
        <svg viewBox="0 0 12 12" className={`size-3 shrink-0 text-mute ${open ? 'rotate-90' : ''}`} aria-hidden="true">
          <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </button>
      {open && (
        <div className="pb-2">
          {shown.length === 0 && hidden === 0 && (
            <p className="px-1 pb-1 text-sm text-mute">
              Tap the pin beside any step or checklist entry to keep up to {MAX_PINS} goals here.
            </p>
          )}
          {shown.length > 0 && (
            <ul className="flex flex-col gap-2">
              {shown.map((p) => (
                <li key={p.key} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => jump(p.request)}
                    className="tap flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-card/80 px-3 text-left"
                  >
                    <span
                      className={`size-2.5 shrink-0 rounded-full ${p.done ? 'bg-emerald' : 'bg-brass'}`}
                      aria-hidden="true"
                    />
                    <span className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate text-[14px] text-mute italic">
                        {p.done ? `${p.kind}, done` : p.kind}
                      </span>
                      <span className={`truncate text-[15px] ${p.done ? 'text-mute line-through' : 'font-semibold'}`}>
                        {p.label}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Unpin goal: ${p.label}`}
                    onClick={() => toggle(p.key)}
                    className="tap flex shrink-0 items-center justify-center rounded-xl text-mute"
                  >
                    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {hidden > 0 && (
            <p className="px-1 pt-1 text-sm text-mute">
              {hidden} pinned {hidden === 1 ? 'goal is' : 'goals are'} out of view until you reach {hidden === 1 ? 'it' : 'them'} again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
