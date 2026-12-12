import { useEffect, useState } from 'react';
import { isChapterOpen, isGuideOpen } from '../data/chapters';
import { OFFICIAL_100, SECTIONS } from '../data/completion';
import type { ChecklistItem, ChecklistSection, For100 } from '../data/model';
import { spotXY } from '../data/places';
import type { CompanionState } from '../engine/types';
import type { Companion } from '../state/useCompanion';
import { useMemorialSites } from '../state/useLazy';
import { useFocus, useFocusTarget } from './focus';
import { Card, CheckButton, Chip, Disclosure, plural, SectionTitle } from './ui';

const FOR100: Readonly<Record<For100, { label: string; tone: 'ok' | 'brass' | 'plain' }>> = {
  required: { label: 'Counts for 100%', tone: 'ok' },
  partly: { label: 'Partly counts', tone: 'brass' },
  'not-required': { label: 'Not needed for 100%', tone: 'plain' },
};

type Unlocked = Readonly<Record<string, number>>;

const openItems = (section: ChecklistSection, unlocked: Unlocked): ChecklistItem[] =>
  section.groups.flatMap((g) => g.items.filter((i) => isChapterOpen(unlocked, i.unlock)));

const allItems = (section: ChecklistSection): number => section.groups.reduce((s, g) => s + g.items.length, 0);

const doneCount = (items: readonly ChecklistItem[], state: CompanionState): number =>
  items.filter((i) => Object.hasOwn(state.checks, i.id)).length;

/**
 * The 100% checklists. Sections, groups and items from parts of the story the
 * player has not opened are not rendered at all, only counted; memorial sites
 * are not even loaded until the epilogue is open.
 */
export function CompletionView({ companion }: { companion: Companion }) {
  const { state, view } = companion;
  const memorials = useMemorialSites(isGuideOpen(state.unlocked, 'e1'));
  const sections = memorials ? [...SECTIONS, memorials] : SECTIONS;
  const visible = sections.filter((s) => isChapterOpen(state.unlocked, s.unlock));
  const lockedSections = sections.length - visible.length;

  return (
    <div className="flex flex-col gap-4">
      <Official companion={companion} sections={visible} storyDone={view.nodes.filter((n) => n.kind === 'main' && n.status === 'done').length} />
      {visible.map((s) => (
        <SectionCard key={s.id} section={s} companion={companion} />
      ))}
      {lockedSections > 0 && (
        <div className="rounded-2xl border border-dashed border-line p-4 text-mute">
          {plural(lockedSections, 'more checklist')} {lockedSections === 1 ? 'opens' : 'open'} with later parts of the
          guide. Nothing from {lockedSections === 1 ? 'it' : 'them'} is shown until then.
        </div>
      )}
    </div>
  );
}

function Official({
  companion,
  sections,
  storyDone,
}: {
  companion: Companion;
  sections: readonly ChecklistSection[];
  storyDone: number;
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
              <span className="text-[15px] text-[#d8cfc4]">{e.requirement}</span>
              <span className="text-sm text-mute">
                {section
                  ? `${doneCount(items, state)} of ${items.length} ticked below`
                  : e.trackedIn === 'route'
                    ? `${plural(storyDone, 'story mission')} ticked on the Route tab`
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

function SectionCard({ section, companion }: { section: ChecklistSection; companion: Companion }) {
  const { state } = companion;
  const { focus } = useFocus();
  const [open, setOpen] = useState(false);
  const wanted = focus?.view === 'complete' && focus.section === section.id;
  useEffect(() => {
    if (wanted) setOpen(true);
  }, [wanted]);

  const items = openItems(section, state.unlocked);
  const done = doneCount(items, state);
  const later = allItems(section) - items.length;
  const f = FOR100[section.for100];

  return (
    <Card>
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-2xl leading-tight">{section.title}</h2>
        <span className="flex flex-wrap items-center gap-2">
          <Chip tone={f.tone}>{f.label}</Chip>
          <span className="text-sm font-bold tabular-nums text-mute">
            {done} / {items.length}
          </span>
        </span>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#2a2420]" aria-hidden="true">
          <i className="block h-full bg-blood" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
        </div>
        <p className="text-[15px] text-[#d8cfc4]">{section.summary}</p>
        <p className="text-sm text-mute">{section.for100Note}</p>
        {later > 0 && <p className="text-sm text-mute">{plural(later, 'more entry', 'more entries')} unlock later.</p>}
      </div>
      <Disclosure label={open ? 'Hide the list' : 'Show the list'} open={open} onToggle={setOpen} className="mt-2">
        {section.groups.map((g) => {
          const groupItems = g.items.filter((i) => isChapterOpen(state.unlocked, i.unlock));
          if (groupItems.length === 0) return null;
          const showTitle = section.groups.length > 1 || g.title !== section.title;
          return (
            <section key={g.id} aria-label={showTitle ? g.title : section.title} className="mt-2">
              {showTitle && (
                <h3 className="text-sm font-bold tracking-wide text-mute uppercase">
                  {g.title}{' '}
                  <span className="tabular-nums">
                    ({doneCount(groupItems, state)}/{groupItems.length})
                  </span>
                </h3>
              )}
              {g.note && <p className="text-sm text-mute">{g.note}</p>}
              <ul className="mt-2 flex flex-col gap-3">
                {groupItems.map((i) => (
                  <ItemRow key={i.id} item={i} companion={companion} />
                ))}
              </ul>
            </section>
          );
        })}
      </Disclosure>
    </Card>
  );
}

function ItemRow({ item, companion }: { item: ChecklistItem; companion: Companion }) {
  const done = Object.hasOwn(companion.state.checks, item.id);
  const ref = useFocusTarget<HTMLLIElement>('complete', item.id);
  const { jump } = useFocus();
  const [tips, setTips] = useState(false);
  return (
    <li ref={ref} tabIndex={-1} className="flex gap-3">
      <CheckButton done={done} label={item.name} onToggle={() => companion.check(item.id, !done)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 break-words">
        <span className={done ? 'text-mute line-through decoration-[#6d6058]' : 'font-semibold'}>{item.name}</span>
        <span className="text-[15px] text-[#d8cfc4]">{item.detail}</span>
        {item.missable && !done && <span className="text-sm font-semibold text-[#f0a49a]">Missable: {item.missable}</span>}
        {(item.synergy ?? []).map((s, i) => (
          <span key={i} className="text-sm text-sky">
            Also: {s}
          </span>
        ))}
        {item.reward && <span className="text-sm text-[#e4d6ad]">Reward: {item.reward}</span>}
        {(item.tips?.length ?? 0) > 0 && (
          <Disclosure label="Tips" open={tips} onToggle={setTips}>
            <ul className="list-disc pl-5 text-[15px] text-[#d8cfc4]">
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
    </li>
  );
}
