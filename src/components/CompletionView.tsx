import { useEffect, useState } from 'react';
import { COUNTERS } from '../data';
import { isChapterOpen, isGuideOpen } from '../data/chapters';
import { OFFICIAL_100, SECTIONS } from '../data/completion';
import type { ChecklistItem, ChecklistSection, For100 } from '../data/model';
import { spotXY } from '../data/places';
import type { CompanionState, NodeKind } from '../engine/types';
import type { Companion } from '../state/useCompanion';
import { keepItem } from '../state/filters';
import { useMemorialSites } from '../state/useLazy';
import { ActiveFilters, useFilters } from './filtering';
import { useFocus, useFocusTarget, useLastJump } from './focus';
import { checkPin, PinButton } from './pins';
import { sectionKey } from './whereToFind';
import { btn, Card, CheckButton, Chip, Disclosure, plural, SectionTitle } from './ui';

/**
 * Parts of the official breakdown counted from the Guide's route, and what
 * each one counts. Any other route-tracked part (a single strand) is followed
 * step by step in the Guide rather than counted here.
 */
const ROUTE_COUNTED: Readonly<Record<string, { kind: NodeKind; noun: string }>> = {
  'story-missions': { kind: 'main', noun: 'story mission' },
  'stranger-strands': { kind: 'stranger', noun: 'stranger mission' },
  'bounty-missions': { kind: 'bounty', noun: 'bounty' },
};

const FOR100: Readonly<Record<For100, { label: string; tone: 'ok' | 'brass' | 'plain' }>> = {
  required: { label: 'Counts for 100%', tone: 'ok' },
  partly: { label: 'Partly counts', tone: 'brass' },
  'not-required': { label: 'Not needed for 100%', tone: 'plain' },
};

type Unlocked = Readonly<Record<string, number>>;

export const openItems = (section: ChecklistSection, unlocked: Unlocked): ChecklistItem[] =>
  section.groups.flatMap((g) => g.items.filter((i) => isChapterOpen(unlocked, i.unlock)));

const allItems = (section: ChecklistSection): number => section.groups.reduce((s, g) => s + g.items.length, 0);

export const doneCount = (items: readonly ChecklistItem[], state: CompanionState): number =>
  items.filter((i) => Object.hasOwn(state.checks, i.id)).length;

/** Challenges have a screen of their own; the 100% checklists keep every other list. */
const CHECKLISTS = SECTIONS.filter((s) => s.id !== 'challenges');

/**
 * The 100% checklists. Sections, groups and items from parts of the story the
 * player has not opened are not rendered at all, only counted; memorial sites
 * are not even loaded until the epilogue is open.
 */
export function CompletionView({ companion }: { companion: Companion }) {
  const { state, view } = companion;
  const { filters } = useFilters();
  const memorials = useMemorialSites(isGuideOpen(state.unlocked, 'e1'));
  const sections = memorials ? [...CHECKLISTS, memorials] : CHECKLISTS;
  const visible = sections.filter((s) => isChapterOpen(state.unlocked, s.unlock));
  const lockedSections = sections.length - visible.length;
  const challenges = SECTIONS.filter((s) => s.id === 'challenges' && isChapterOpen(state.unlocked, s.unlock));
  const filteredOut = visible
    .flatMap((s) => openItems(s, state.unlocked))
    .filter((i) => !keepItem(filters, i, Object.hasOwn(state.checks, i.id))).length;

  return (
    <div className="flex flex-col gap-4">
      <Official
        companion={companion}
        sections={[...visible, ...challenges]}
        doneOfKind={(kind) => view.nodes.filter((n) => n.kind === kind && n.status === 'done').length}
      />
      <ActiveFilters hiddenCount={filteredOut} />
      {visible.map((s) => (
        <SectionCard key={s.id} section={s} companion={companion} />
      ))}
      {lockedSections > 0 && (
        <div className="rounded-2xl border border-dashed border-line p-4 text-mute">
          {plural(lockedSections, 'more checklist')} {lockedSections === 1 ? 'opens' : 'open'} with later parts of the
          guide. Nothing from {lockedSections === 1 ? 'it' : 'them'} is shown until then.
        </div>
      )}
      <Counters companion={companion} />
    </div>
  );
}

/** Running totals kept from older backups, for anyone who prefers counting to ticking. */
function Counters({ companion }: { companion: Companion }) {
  return (
    <Card>
      <SectionTitle>Quick counters</SectionTitle>
      <p className="-mt-2 mb-3 text-[15px] text-mute">
        Running totals, kept from older backups. For item-by-item lists with locations, use the lists above.
      </p>
      <ul className="flex flex-col gap-3">
        {COUNTERS.map((c) => {
          const value = Math.min(c.total, companion.state.counters[c.key] ?? 0);
          return (
            <li key={c.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
              <div>
                <b className="font-semibold">{c.label}</b>
                <div className="font-bold tabular-nums text-mute">
                  {value} / {c.total}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={btn}
                  aria-label={`One less: ${c.label}`}
                  onClick={() => companion.setCount(c.key, value - 1)}
                >
                  −
                </button>
                <button
                  type="button"
                  className={btn}
                  aria-label={`One more: ${c.label}`}
                  onClick={() => companion.setCount(c.key, Math.min(c.total, value + 1))}
                >
                  +
                </button>
              </div>
              <div className="col-span-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <i className="block h-full bg-brass" style={{ width: `${(value / c.total) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Official({
  companion,
  sections,
  doneOfKind,
}: {
  companion: Companion;
  sections: readonly ChecklistSection[];
  doneOfKind: (kind: NodeKind) => number;
}) {
  const { state } = companion;
  const entries = OFFICIAL_100.filter((e) => isChapterOpen(state.unlocked, e.unlock));
  const locked = OFFICIAL_100.length - entries.length;
  const byId = new Map(sections.map((s) => [s.id, s]));
  return (
    <Card>
      <SectionTitle>What 100% means</SectionTitle>
      <p className="-mt-2 mb-3 text-[15px] text-mute">
        The game’s own completion percentage, part by part, and where this app tracks each one.
      </p>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => {
          const section = e.trackedIn ? byId.get(e.trackedIn) : undefined;
          const items = section ? openItems(section, state.unlocked) : [];
          return (
            <li key={e.id} className="flex flex-col">
              <b className="font-semibold">{e.title}</b>
              <span className="text-[15px] text-paper">{e.requirement}</span>
              <span className="text-sm text-mute">
                {section
                  ? `${doneCount(items, state)} of ${allItems(section)} ticked ${section.id === 'challenges' ? 'in Challenges' : 'below'}${
                      allItems(section) > items.length ? ` (${allItems(section) - items.length} open later)` : ''
                    }`
                  : e.trackedIn === 'route'
                    ? routeLine(e.id, doneOfKind)
                    : 'Not tracked item by item here'}
              </span>
            </li>
          );
        })}
      </ul>
      {locked > 0 && <p className="mt-3 text-sm text-mute">{plural(locked, 'more part')} of the breakdown open later.</p>}
    </Card>
  );
}

function routeLine(id: string, doneOfKind: (kind: NodeKind) => number): string {
  const counted = ROUTE_COUNTED[id];
  if (!counted) return 'Its steps are in the Guide’s route';
  const n = doneOfKind(counted.kind);
  return `${plural(n, counted.noun, counted.noun === 'bounty' ? 'bounties' : undefined)} ticked in the Guide`;
}

function SectionCard({ section, companion }: { section: ChecklistSection; companion: Companion }) {
  const { state } = companion;
  const { focus } = useFocus();
  const { filters } = useFilters();
  const jumped = useLastJump('complete', filters);
  const [open, setOpen] = useState(false);
  const wanted = focus?.view === 'complete' && focus.section === section.id;
  const ref = useFocusTarget<HTMLDivElement>('complete', sectionKey(section.id));
  useEffect(() => {
    if (wanted) setOpen(true);
  }, [wanted]);

  const items = openItems(section, state.unlocked);
  const done = doneCount(items, state);
  const later = allItems(section) - items.length;
  const f = FOR100[section.for100];

  return (
    <Card>
      <div ref={ref} tabIndex={-1} className="flex flex-col gap-1">
        <h2 className="text-[24px] leading-tight font-semibold">{section.title}</h2>
        <span className="flex flex-wrap items-center gap-2">
          <Chip tone={f.tone}>{f.label}</Chip>
          <span className="text-sm font-bold tabular-nums text-mute">
            {done} / {items.length}
          </span>
        </span>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <i className="block h-full bg-brass" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
        </div>
        <p className="text-[15px] text-paper">{section.summary}</p>
        <p className="text-sm text-mute">{section.for100Note}</p>
        {later > 0 && <p className="text-sm text-mute">{plural(later, 'more entry', 'more entries')} unlock later.</p>}
      </div>
      <Disclosure label={open ? 'Hide the list' : 'Show the list'} open={open} onToggle={setOpen} className="mt-2">
        {section.groups.map((g) => {
          const groupItems = g.items.filter((i) => isChapterOpen(state.unlocked, i.unlock));
          const listed = groupItems.filter(
            (i) => keepItem(filters, i, Object.hasOwn(state.checks, i.id)) || i.id === jumped,
          );
          if (listed.length === 0) return null;
          const showTitle = section.groups.length > 1 || g.title !== section.title;
          return (
            <section key={g.id} aria-label={showTitle ? g.title : section.title} className="mt-2">
              {showTitle && (
                <h3 className="text-[17px] font-semibold text-paper">
                  {g.title}{' '}
                  <span className="tabular-nums">
                    ({doneCount(groupItems, state)}/{groupItems.length})
                  </span>
                </h3>
              )}
              {g.note && <p className="text-sm text-mute">{g.note}</p>}
              <ul className="mt-2 flex flex-col gap-3">
                {listed.map((i) => (
                  <ItemRow key={i.id} item={i} companion={companion} view="complete" />
                ))}
              </ul>
            </section>
          );
        })}
      </Disclosure>
    </Card>
  );
}

export function ItemRow({
  item,
  companion,
  view,
}: {
  item: ChecklistItem;
  companion: Companion;
  view: 'complete' | 'challenges';
}) {
  const done = Object.hasOwn(companion.state.checks, item.id);
  const ref = useFocusTarget<HTMLLIElement>(view, item.id);
  const { jump } = useFocus();
  const [tips, setTips] = useState(false);
  return (
    <li ref={ref} tabIndex={-1} className="flex gap-3">
      <CheckButton done={done} label={item.name} onToggle={() => companion.check(item.id, !done)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 break-words">
        <span className={done ? 'text-mute line-through decoration-brass-deep' : 'font-semibold'}>{item.name}</span>
        <span className="text-[15px] text-paper">{item.detail}</span>
        {item.missable && !done && <span className="text-sm font-semibold text-crimson-ink">Missable: {item.missable}</span>}
        {(item.synergy ?? []).map((s, i) => (
          <span key={i} className="text-sm text-sky">
            Also: {s}
          </span>
        ))}
        {item.reward && <span className="text-sm text-paper">Reward: {item.reward}</span>}
        {(item.tips?.length ?? 0) > 0 && (
          <Disclosure label="Tips" open={tips} onToggle={setTips}>
            <ul className="list-disc pl-5 text-[15px] text-paper">
              {(item.tips ?? []).map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </Disclosure>
        )}
        {item.spot && (
          <button
            type="button"
            onClick={() => jump({ view: 'map', ...spotXY(item.spot as NonNullable<typeof item.spot>), key: `check:${item.id}` })}
            className="tap -ml-1 self-start rounded-lg px-1 text-sm font-semibold text-sky"
          >
            Show on map
          </button>
        )}
      </div>
      <PinButton pinKey={checkPin(item.id)} label={item.name} />
    </li>
  );
}
