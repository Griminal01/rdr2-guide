import type { ReactNode } from 'react';
import { isChapterOpen } from '../data/chapters';
import { SECTIONS } from '../data/completion';
import { openSatchels, openTrinkets, satchelCheckId, trinketCheckId } from '../data/huntingProgress';
import type { Companion } from '../state/useCompanion';
import { doneCount, openItems } from './CompletionView';
import { SectionTitle } from './ui';

const CHALLENGES = SECTIONS.find((s) => s.id === 'challenges');
const CHECKLISTS = SECTIONS.filter((s) => s.id !== 'challenges');

/** "{done} of {n}" under a thin brass bar. */
function Progress({ done, total }: { done: number; total: number }) {
  return (
    <>
      <span className="text-[15px] text-mute tabular-nums">
        <b className="font-semibold text-ink">{done}</b> of {total}
      </span>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <i className="block h-full bg-brass" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </span>
    </>
  );
}

function Row({ href, title, line, children }: { href: string; title: string; line: string; children: ReactNode }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <a href={href} className="tap flex w-full items-center gap-3 py-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="font-semibold">{title}</b>
          <span className="text-[15px] text-paper">{line}</span>
          <span className="mt-1 block">{children}</span>
        </span>
        <svg viewBox="0 0 12 12" className="size-3 shrink-0 text-mute" aria-hidden="true">
          <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </a>
    </li>
  );
}

/**
 * The Checklists tab: one row for each reference list, with how far the
 * player is through what is open. Only open entries are counted, and nothing
 * from a part that is not open is named.
 */
export function ChecklistsIndex({ companion }: { companion: Companion }) {
  const { state } = companion;
  const items = CHECKLISTS.filter((s) => isChapterOpen(state.unlocked, s.unlock)).flatMap((s) => openItems(s, state.unlocked));
  const crafted = [
    ...openSatchels(state).map((s) => satchelCheckId(s.id)),
    ...openTrinkets(state).map((t) => trinketCheckId(t.id)),
  ];
  const craftedDone = crafted.filter((id) => Object.hasOwn(state.checks, id)).length;
  const challengesOpen = CHALLENGES !== undefined && isChapterOpen(state.unlocked, CHALLENGES.unlock);
  const ranks = CHALLENGES ? CHALLENGES.groups.reduce((n, g) => n + g.items.length, 0) : 0;

  return (
    <div>
      <SectionTitle>Checklists</SectionTitle>
      <ul className="flex flex-col">
        <Row href="#complete" title="100% checklists" line="Legendary animals, hideouts and collectibles.">
          <Progress done={doneCount(items, state)} total={items.length} />
        </Row>
        <Row href="#hunt" title="Hunting and crafting" line="Pelts to keep, satchels, talismans and trinkets.">
          <Progress done={craftedDone} total={crafted.length} />
        </Row>
        <Row href="#challenges" title="Challenges" line="Nine categories, ten ranks each.">
          {CHALLENGES && challengesOpen ? (
            <Progress done={doneCount(openItems(CHALLENGES, state.unlocked), state)} total={ranks} />
          ) : (
            <span className="text-[15px] text-mute">Opens with the next part of the guide.</span>
          )}
        </Row>
      </ul>
    </div>
  );
}

/** The link back to the index, at the top of the 100%, Hunting and Challenges screens. */
export function ListsBack() {
  return (
    <a href="#lists" className="tap mb-2 inline-flex items-center gap-1 text-[15px] font-semibold text-brass">
      <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
        <path d="M8 2L4 6l4 4" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      Checklists
    </a>
  );
}
