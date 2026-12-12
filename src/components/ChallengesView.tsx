import { useEffect, useState } from 'react';
import { isChapterOpen } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import type { ChecklistGroup } from '../data/model';
import { keepItem } from '../state/filters';
import type { Companion } from '../state/useCompanion';
import { doneCount, ItemRow, openItems } from './CompletionView';
import { ActiveFilters, useFilters } from './filtering';
import { useFocus, useLastJump } from './focus';
import { Card, Chip, Disclosure, plural, SectionTitle } from './ui';

const SECTION = SECTIONS.find((s) => s.id === 'challenges');

/**
 * The nine challenge categories. Only the active rank of a category counts,
 * so each card leads with it; the other ranks sit behind a disclosure. Ranks
 * that unlock later in the story are counted, not shown, until their part of
 * the guide is open.
 */
export function ChallengesView({ companion }: { companion: Companion }) {
  const { state } = companion;
  const { filters } = useFilters();
  if (!SECTION || !isChapterOpen(state.unlocked, SECTION.unlock)) {
    return <p className="text-mute">Challenges open with the next part of the guide.</p>;
  }
  const items = openItems(SECTION, state.unlocked);
  const done = doneCount(items, state);
  const total = SECTION.groups.reduce((n, g) => n + g.items.length, 0);
  const later = total - items.length;
  const hidden = items.filter((i) => !keepItem(filters, i, Object.hasOwn(state.checks, i.id))).length;
  const finished = SECTION.groups.filter((g) => g.items.every((i) => Object.hasOwn(state.checks, i.id))).length;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <SectionTitle>Challenges</SectionTitle>
        <p className="-mt-2 text-[15px] text-paper">{SECTION.summary}</p>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Chip tone="ok">Counts for 100%</Chip>
          <span className="text-[15px] text-mute">
            <b className="font-semibold text-ink tabular-nums">{done}</b> of {total} ranks done,{' '}
            {plural(finished, 'category', 'categories')} finished
            {later > 0 && `, ${later} open later`}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <i className="block h-full bg-brass" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
        <p className="mt-2 text-sm text-mute">{SECTION.for100Note}</p>
      </Card>
      <ActiveFilters hiddenCount={hidden} />
      {SECTION.groups.map((g) => (
        <CategoryCard key={g.id} group={g} companion={companion} />
      ))}
    </div>
  );
}

function CategoryCard({ group, companion }: { group: ChecklistGroup; companion: Companion }) {
  const { state } = companion;
  const { filters } = useFilters();
  const { focus } = useFocus();
  const jumped = useLastJump('challenges', filters);
  const [open, setOpen] = useState(false);

  const isDone = (id: string) => Object.hasOwn(state.checks, id);
  const ranks = group.items.filter((i) => isChapterOpen(state.unlocked, i.unlock));
  const later = group.items.length - ranks.length;
  const active = ranks.find((i) => !isDone(i.id));
  const others = ranks.filter((i) => i !== active && (keepItem(filters, i, isDone(i.id)) || i.id === jumped));
  const showActive = active && (keepItem(filters, active, false) || active.id === jumped);
  const done = doneCount(ranks, state);

  // A jump to a rank behind the disclosure opens it.
  const wanted = focus?.view === 'challenges' && others.some((i) => i.id === focus.key);
  useEffect(() => {
    if (wanted) setOpen(true);
  }, [wanted]);

  return (
    <Card tone={done === group.items.length ? 'ok' : 'plain'}>
      <div className="flex items-baseline gap-2">
        <h2 className="flex-1 text-[24px] leading-tight font-semibold">{group.title}</h2>
        <span className="text-sm font-bold tabular-nums text-mute">
          {done} / {group.items.length}
        </span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <i
          className={`block h-full ${done === group.items.length ? 'bg-emerald' : 'bg-brass'}`}
          style={{ width: `${(done / group.items.length) * 100}%` }}
        />
      </div>
      {group.note && <p className="mt-2 text-sm text-mute">{group.note}</p>}

      {active ? (
        showActive && (
          <section aria-label={`Active rank: ${active.name}`} className="mt-3">
            <h3 className="mb-1 text-[15px] font-semibold text-brass italic">The rank that counts now</h3>
            <ul className="flex flex-col gap-3">
              <ItemRow item={active} companion={companion} view="challenges" />
            </ul>
          </section>
        )
      ) : later === 0 ? (
        <p className="mt-3 font-semibold text-emerald-ink">All ten ranks done.</p>
      ) : null}
      {later > 0 && <p className="mt-2 text-sm text-mute">{plural(later, 'more rank')} open with later parts of the guide.</p>}

      {others.length > 0 && (
        <Disclosure
          label={open ? 'Hide the other ranks' : `Other ranks (${others.length})`}
          open={open}
          onToggle={setOpen}
          className="mt-2"
        >
          <ul className="flex flex-col gap-3">
            {others.map((i) => (
              <ItemRow key={i.id} item={i} companion={companion} view="challenges" />
            ))}
          </ul>
        </Disclosure>
      )}
    </Card>
  );
}
