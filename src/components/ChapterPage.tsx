import { useEffect, useId, useState } from 'react';
import { GUIDE_CHAPTERS, gateLabel, openGuides, type ResolvedGuide, type ResolvedStep } from '../data/chapters';
import type { StoryChapter } from '../data/model';
import { guideExtraId } from '../data/pinLayers';
import { auditChapter, preFinaleAudit, recommend } from '../engine/recommender';
import { activeFilterCount, keepNode, type Filters } from '../state/filters';
import { homeChapter, leadingDone, locate, openElsewhere, pageEntries, type PageEntry } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { AuditCard } from './AuditCard';
import { ChapterPicker, GateCard, isGuideChapter, isStoryChapter, type Page } from './ChapterPicker';
import { ActiveFilters, useFilters } from './filtering';
import { useFocus, useLastJump } from './focus';
import { CompanionRow, ErrandRow, isChecked, RequestRow } from './GuideExtras';
import { GuideStep } from './GuideSteps';
import { Handbill } from './Handbill';
import type { StepActions } from './StepRow';
import { btn, Card, Disclosure, plural, SectionTitle } from './ui';

interface PageProps {
  chapter: StoryChapter;
  /** The chapter the player is in (the last reached once the story is done). */
  isHome: boolean;
  /** The chapter's guide, once loaded; undefined while gated, loading, failed, or for Chapter I. */
  guide: ResolvedGuide | undefined;
  loading: boolean;
  error: string | null;
  companion: Companion;
  actions: StepActions;
  onPick: (page: Page) => void;
}

/**
 * One chapter's page: its heading, its gate while the guide is still locked,
 * and, once the guide has loaded or is known to be absent, the walkthrough.
 */
export function ChapterPage({ chapter, isHome, guide, loading, error, companion, actions, onPick }: PageProps) {
  const { state, view } = companion;
  const open = openGuides(state.unlocked);
  const seen = view.chapters.find((c) => c.id === chapter);
  // Never the chapter's id: an engine id stays out of the DOM.
  const title = seen?.title ?? (isGuideChapter(chapter) ? gateLabel(chapter, true) : 'This part');
  const camp = seen?.camp ?? guide?.camp ?? '';
  // Every closed gate up to this chapter; on a reached chapter, all of them are reached too.
  const closed = isGuideChapter(chapter)
    ? GUIDE_CHAPTERS.slice(0, GUIDE_CHAPTERS.indexOf(chapter) + 1).filter((id) => !open.includes(id))
    : [];
  const [about, setAbout] = useState(false);
  const facts = [
    ['How long it lasts', seen?.length],
    ['Where to roam', seen?.roam],
    ['Honour, if you play a part', seen?.honour],
  ].filter((f): f is [string, string] => typeof f[1] === 'string');

  return (
    <>
      <div>
        <h2 className="font-display text-[30px] leading-none">{title}</h2>
        {camp && (
          <p className="mt-1 text-mute italic">
            {chapter === view.current ? (
              <>
                <span className="font-semibold text-brass not-italic">You are here</span>, camped at {camp}
              </>
            ) : (
              `Camp at ${camp}`
            )}
          </p>
        )}
        <Counts chapter={chapter} guide={guide} companion={companion} />
        {!seen && (
          <p className="mt-2 text-sm text-paper">
            You have not reached this part yet. Step names stay hidden until you tap to show them.
          </p>
        )}
        {!isHome && (
          <button type="button" className={`${btn} mt-3`} onClick={() => onPick(homeChapter(view))}>
            Back to where you are
          </button>
        )}
        {(guide || facts.length > 0) && (
          <Disclosure label="About this chapter" open={about} onToggle={setAbout} className="mt-2">
            {guide && <p className="text-paper">{guide.intro}</p>}
            {facts.length > 0 && (
              <dl className="grid gap-2 text-[16px] text-paper">
                {facts.map(([label, text]) => (
                  <div key={label}>
                    <dt className="text-[14px] text-mute italic">{label}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </Disclosure>
        )}
      </div>

      {seen && closed.length > 0 && isGuideChapter(chapter) && (
        <GateCard
          gate={chapter}
          reached
          upToHere={closed.length > 1}
          onOpen={() => {
            // `setGate` updates state functionally and opens only the next gate, so these open one after another.
            for (const id of closed) companion.setGate(id, true);
          }}
        />
      )}

      {loading ? (
        <Card>
          <p role="status" className="text-mute">
            Loading the guide…
          </p>
        </Card>
      ) : (
        <>
          {error && (
            <Card tone="alert">
              <p role="alert">The guide could not be loaded: {error}</p>
            </Card>
          )}
          <ChapterBody
            key={guide ? 'guide' : 'view'}
            chapter={chapter}
            isHome={isHome}
            guide={guide}
            companion={companion}
            actions={actions}
            onPick={onPick}
          />
        </>
      )}
    </>
  );
}

function Counts({ chapter, guide, companion }: { chapter: StoryChapter; guide: ResolvedGuide | undefined; companion: Companion }) {
  const { state, view } = companion;
  const number = 'font-semibold text-ink tabular-nums';
  if (!guide) {
    const nodes = view.nodes.filter((n) => n.chapter === chapter);
    const total = nodes.length + (view.chapters.find((c) => c.id === chapter)?.upcomingCount ?? 0);
    return (
      <p className="mt-2 text-[15px] text-mute">
        <b className={number}>{nodes.filter((n) => n.status === 'done').length}</b> of {plural(total, 'route step')} done
      </p>
    );
  }
  const steps = guide.order.filter((e): e is ResolvedStep => e.type === 'step');
  const done = steps.filter((s) => view.byId.get(s.node)?.status === 'done').length;
  const extras = [
    ...guide.order.flatMap((e) => (e.type === 'interlude' ? [guideExtraId(guide.chapter, 'interlude', e.id)] : [])),
    ...guide.companions.map((c) => guideExtraId(guide.chapter, 'companion', c.id)),
    ...guide.campRequests.map((r) => guideExtraId(guide.chapter, 'request', r.id)),
  ];
  return (
    <p className="mt-2 text-[15px] text-mute">
      <b className={number}>{done}</b> of {plural(steps.length, 'route step')} done,{' '}
      <b className={number}>{extras.filter((id) => isChecked(state, id)).length}</b> of {plural(extras.length, 'extra')} ticked
    </p>
  );
}

/** Whether a row stays listed under the filters. The handbill is never filtered. */
function kept(filters: Filters, entry: PageEntry): boolean {
  if (entry.type === 'errand') {
    return !filters.missableOnly && filters.kinds.length === 0 && !(filters.hideDone && entry.done);
  }
  if (entry.node) return keepNode(filters, entry.node);
  // A step not reached yet: its kind is all the page knows of it.
  const kind = entry.guide?.kind;
  return !filters.missableOnly && (filters.kinds.length === 0 || (kind !== undefined && filters.kinds.includes(kind)));
}

/**
 * The walkthrough of one chapter, mounted once its guide has loaded (or is
 * known to be absent), so the finished fold is worked out from the full list.
 */
function ChapterBody({
  chapter,
  isHome,
  guide,
  companion,
  actions,
  onPick,
}: Omit<PageProps, 'loading' | 'error'>) {
  const { state, view } = companion;
  const { filters } = useFilters();
  const jumped = useLastJump('guide', filters);
  const { focus } = useFocus();
  const thenId = useId();

  const lastChance = isHome ? preFinaleAudit(view) : null;
  const rec = isHome ? recommend(view, { limit: 1 })[0] : undefined;
  const onHandbill = rec?.node.id ?? null;
  const entries = pageEntries({ chapter, view, guide, checks: state.checks, onHandbill });
  const seen = view.chapters.find((c) => c.id === chapter);

  // As the page stood when it opened: a step ticked while it is open stays where it is.
  const [folded] = useState(() => leadingDone(entries));
  const [unfolded, setUnfolded] = useState(false);
  // Opened ahead of the story, the player has already said they want to see the whole order.
  const [lookAhead, setLookAhead] = useState(() => !seen);
  const [gangOpen, setGangOpen] = useState(false);
  const [requestsOpen, setRequestsOpen] = useState(false);

  // Arriving by a jump: open whatever is in the way; the row itself then scrolls, glows and unfolds.
  useEffect(() => {
    if (focus?.view !== 'guide' || focus.chapter !== chapter) return;
    const where = locate(focus.key, { chapter, entries, folded, onHandbill, guide });
    if (where === 'folded') setUnfolded(true);
    else if (where === 'ahead') setLookAhead(true);
    else if (where === 'gang') setGangOpen(true);
    else if (where === 'requests') setRequestsOpen(true);
    // Only a new jump should open anything.
  }, [focus]);

  const candidates = entries.filter((e) => lookAhead || !e.ahead);
  const shown = candidates.filter((e) => e.key === jumped || kept(filters, e));
  const tucked = unfolded ? 0 : shown.filter((e) => folded.has(e.key)).length;
  const rows = tucked > 0 ? shown.filter((e) => !folded.has(e.key)) : shown;
  const ahead = guide ? entries.filter((e) => e.ahead && e.type === 'step').length : (seen?.upcomingCount ?? 0);
  const check = auditChapter(view, chapter);
  const elsewhere = isHome ? openElsewhere(view) : { count: 0, chapter: null, chapters: 0 };
  const companionsDone = guide?.companions.filter((c) => isChecked(state, guideExtraId(guide.chapter, 'companion', c.id))).length ?? 0;
  const requestsDone = guide?.campRequests.filter((r) => isChecked(state, guideExtraId(guide.chapter, 'request', r.id))).length ?? 0;
  // The missables check knows only route steps: the guide's missable extras, still unticked, are counted here.
  const extrasAtRisk = {
    gang: guide?.companions.filter((c) => c.missable && !isChecked(state, guideExtraId(guide.chapter, 'companion', c.id))).length ?? 0,
    requests: guide?.campRequests.filter((r) => r.missable && !isChecked(state, guideExtraId(guide.chapter, 'request', r.id))).length ?? 0,
  };

  return (
    <>
      {lastChance && <AuditCard audit={lastChance} actions={actions} automatic extras={extrasAtRisk} />}
      {isHome && view.complete && (
        <Card>
          <SectionTitle>The story is done</SectionTitle>
          <p className="text-paper">Every story mission is ticked off. Well ridden.</p>
        </Card>
      )}
      {rec && <Handbill key={rec.node.id} rec={rec} actions={actions} companion={companion} />}

      <ActiveFilters hiddenCount={candidates.length - shown.length} />
      <section aria-labelledby={thenId}>
        <h2 id={thenId} className="mb-2 text-[24px] leading-tight font-semibold">
          Then
        </h2>
        {tucked > 0 && (
          <button
            type="button"
            aria-expanded={false}
            onClick={() => setUnfolded(true)}
            className="tap mb-1 flex w-full items-center gap-2 rounded-lg border border-dashed border-edge/60 px-3 text-left text-[15px] font-semibold text-paper"
          >
            <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
              <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
            Show {tucked} finished {tucked === 1 ? 'step' : 'steps'}
          </button>
        )}
        {rows.length > 0 ? (
          <ol className="flex flex-col gap-2">
            {rows.map((entry) =>
              entry.type === 'step' ? (
                <GuideStep key={entry.key} entry={entry} guide={guide} companion={companion} actions={actions} />
              ) : (
                <ErrandRow key={entry.key} entry={entry} companion={companion} />
              ),
            )}
          </ol>
        ) : tucked > 0 ? null : candidates.length > 0 && activeFilterCount(filters) > 0 ? (
          <p className="text-[15px] text-mute">Nothing here matches your filters.</p>
        ) : (
          <p className="text-[15px] text-mute">Nothing else to do here yet.</p>
        )}
        {ahead > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-[15px] text-mute italic">
              {ahead} more {ahead === 1 ? 'step' : 'steps'} unlock as you go.
            </p>
            {guide && (
              <button type="button" aria-expanded={lookAhead} onClick={() => setLookAhead(!lookAhead)} className={btn}>
                Look ahead
              </button>
            )}
          </div>
        )}
      </section>

      {guide && (guide.companions.length > 0 || guide.campRequests.length > 0) && (
        <Card>
          <div className="flex flex-col gap-2">
            {guide.companions.length > 0 && (
              <Disclosure
                label={`With the gang (${companionsDone} of ${guide.companions.length})`}
                open={gangOpen}
                onToggle={setGangOpen}
              >
                <p className="text-sm text-mute">Activities with companions. Most give camp morale, honour or loot.</p>
                <ul className="flex flex-col gap-3">
                  {guide.companions.map((c) => (
                    <CompanionRow key={c.id} activity={c} chapter={guide.chapter} companion={companion} />
                  ))}
                </ul>
              </Disclosure>
            )}
            {guide.campRequests.length > 0 && (
              <Disclosure
                label={`Camp requests (${requestsDone} of ${guide.campRequests.length})`}
                open={requestsOpen}
                onToggle={setRequestsOpen}
              >
                <ul className="flex flex-col gap-3">
                  {guide.campRequests.map((r) => (
                    <RequestRow key={r.id} request={r} chapter={guide.chapter} companion={companion} />
                  ))}
                </ul>
              </Disclosure>
            )}
          </div>
        </Card>
      )}

      {check && !(chapter === view.current && preFinaleAudit(view)) && (
        <AuditCard audit={check} actions={actions} title="Can be lost in this chapter" extras={extrasAtRisk} />
      )}

      {elsewhere.count > 0 && elsewhere.chapter !== null && isStoryChapter(elsewhere.chapter) && (
        <button type="button" className={`${btn} self-start`} onClick={() => onPick(elsewhere.chapter as StoryChapter)}>
          {elsewhere.count} {elsewhere.count === 1 ? 'step' : 'steps'} still open in{' '}
          {elsewhere.chapters > 1 ? 'earlier chapters' : 'an earlier chapter'}
        </button>
      )}

      <ChapterPicker companion={companion} page={chapter} onPick={onPick} />
    </>
  );
}
