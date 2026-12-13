// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { VIEWS, type ViewId } from './components/Header';
import { GRAPH } from './data';
import { createView, type VisibleNode } from './engine/graph';
import { recommend } from './engine/recommender';
import { createEmptyState } from './engine/state';
import { STORAGE_KEY, type KeyValueStore } from './engine/storage';
import type { CompanionState } from './engine/types';
import { V1_PAGE_DEFAULT, V3_BACKUP } from './engine/__fixtures__/legacy-backups';
import { GUIDE_CHAPTERS, isChapterOpen, loadGuide } from './data/chapters';
import { guideExtraId } from './data/pinLayers';
import { SECTIONS } from './data/completion';
import { PLACE_NAMED } from './test/spoilerText';

/**
 * Records every gated guide module that gets imported. A gated chapter's text
 * must never be parsed, let alone rendered, before the player opens its gate.
 */
const imported = vi.hoisted(() => [] as string[]);
vi.mock('./data/chapters/ch3', async (original) => (imported.push('c3'), original()));
vi.mock('./data/chapters/ch4', async (original) => (imported.push('c4'), original()));
vi.mock('./data/chapters/ch5', async (original) => (imported.push('c5'), original()));
vi.mock('./data/chapters/ch6', async (original) => (imported.push('c6'), original()));
vi.mock('./data/chapters/ep1', async (original) => (imported.push('e1'), original()));
vi.mock('./data/chapters/ep2', async (original) => (imported.push('e2'), original()));
vi.mock('./data/memorials', async (original) => (imported.push('memorials'), original()));

const ALL_VIEWS = VIEWS;

class MemoryStore implements KeyValueStore {
  readonly data = new Map<string, string>();
  getItem = (k: string) => this.data.get(k) ?? null;
  setItem = (k: string, v: string) => void this.data.set(k, v);
  removeItem = (k: string) => void this.data.delete(k);
}

/** Everything up to and including a story mission done. */
function stateThrough(mainId: string): CompanionState {
  const cut = GRAPH.position.get(mainId) as number;
  return { ...createEmptyState(1), completed: Object.fromEntries(GRAPH.order.slice(0, cut + 1).map((id) => [id, 1])) };
}

function seeded(state: CompanionState): MemoryStore {
  const store = new MemoryStore();
  store.setItem(STORAGE_KEY, JSON.stringify(state));
  return store;
}

const firstMainOf = (chapter: string): string =>
  GRAPH.mainline.find((id) => GRAPH.nodes.get(id)?.chapter === chapter) as string;
/** Chapter III reached, its guide still behind its gate (as in `e2e/mobile.spec.ts`). */
const MID_C3_GATED = stateThrough('c3.a-short-walk-in-a-pretty-town');
/** Two reached chapters whose guides are both still gated. */
const MID_C4_GATED = stateThrough(firstMainOf('c4'));
const EARLY_C2 = stateThrough('c2.who-is-not-without-sin');
const MID_C2 = stateThrough('c2.the-spines-of-america');
/** Chapter II with its point of no return as the next story mission. */
const C2_LAST_CHANCE = stateThrough(GRAPH.mainline[GRAPH.mainline.indexOf('c2.the-sheep-and-the-goats') - 1] as string);

/** A state with some route steps left unticked. */
const without = (state: CompanionState, ids: readonly string[]): CompanionState => ({
  ...state,
  completed: Object.fromEntries(Object.entries(state.completed).filter(([id]) => !ids.includes(id))),
});
/** The first side step of a chapter that is still open, not missed, when it alone is left unticked at Chapter IV. */
function openSideStep(chapter: string): string {
  const later = stateThrough(firstMainOf('c4'));
  const id = GRAPH.byChapter.get(chapter)?.find(
    (n) => GRAPH.nodes.get(n)?.kind !== 'main' && createView(GRAPH, without(later, [n])).byId.get(n)?.status === 'available',
  );
  if (!id) throw new Error(`no open side step in ${chapter}`);
  return id;
}

/** Restores a backup of `state` from the backup sheet, then closes the sheet. */
async function restore(state: CompanionState) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
  await user.click(screen.getByRole('textbox'));
  await user.paste(JSON.stringify(state));
  await user.click(screen.getByRole('button', { name: 'Review pasted backup' }));
  await user.click(screen.getByRole('button', { name: 'Merge into my progress' }));
  await user.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
}

/** The Guide tab is the current one, and a jump has focused and lit up the row (or handbill) holding `text`. */
async function landedOn(text: string, tag: 'LI' | 'SECTION' | 'either' = 'LI'): Promise<HTMLElement> {
  await waitFor(() => expect(screen.getByRole('link', { name: 'Guide' })).toHaveAttribute('aria-current', 'page'));
  await waitFor(() => expect(tag === 'either' ? ['LI', 'SECTION'] : [tag]).toContain(document.activeElement?.tagName));
  const target = document.activeElement as HTMLElement;
  expect(target.textContent).toContain(text);
  expect(target).toHaveClass('flash');
  return target;
}

/** Types into the search sheet and picks the result labelled exactly `label`. */
async function searchAndPick(label: string) {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Search and filter' }));
  await user.type(screen.getByRole('searchbox'), label);
  const sheet = screen.getByRole('region', { name: 'Search and filter' });
  const hit = within(sheet)
    .getAllByRole('button')
    .find((b) => b.querySelector('.font-semibold')?.textContent === label);
  expect(hit, `a search result for ${label}`).toBeDefined();
  await user.click(hit as HTMLElement);
}

async function go(view: ViewId) {
  await act(async () => {
    window.location.hash = `#${view}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  // Lazily loaded guides and the map finish loading.
  await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
  await waitFor(() => expect(screen.queryByText('Loading the map…')).toBeNull());
}

/**
 * Opens every disclosure and every "best choice" on the page, the way a
 * curious player would, but never a "Tap to show" reveal: those are the
 * player's explicit consent and are tested separately.
 */
async function expandAll() {
  const user = userEvent.setup();
  for (let round = 0; round < 6; round++) {
    const closed = [
      ...document.querySelectorAll<HTMLElement>('button[aria-expanded="false"]'),
      ...screen.queryAllByRole('button', { name: 'Show the best choice' }),
    ];
    if (closed.length === 0) return;
    for (const b of closed) if (b.isConnected) await user.click(b);
  }
}

/** All rendered text plus every attribute value: where a leak could hide. */
function domText(): string {
  const attrs = [...document.body.querySelectorAll('*')].flatMap((el) => [...el.attributes].map((a) => a.value));
  return `${document.body.textContent ?? ''}\n${attrs.join('\n')}`;
}

beforeEach(() => {
  window.location.hash = '';
});
afterEach(cleanup);

describe('Spoiler Firewall in the DOM', () => {
  const state = stateThrough('c2.good-honest-snake-oil');
  const view = createView(GRAPH, state);
  const visibleTitles = view.nodes.map((n) => n.title).join('\n');
  // Robberies named after a place may be named as places (map labels, item locations).
  const hidden = [...GRAPH.nodes.values()].filter((n) => !view.byId.has(n.id) && !PLACE_NAMED.has(n.id));

  /** The page as it stands names nothing locked: no ids, hidden titles, unreached chapters or the next mission. */
  function expectNothingLocked(where: string) {
    const text = domText();
    // Node ids are derived from titles, so they must never reach the DOM.
    expect(text, where).not.toMatch(/(?:^|[^a-z0-9])(?:c[1-6]|e[12])\.[a-z]/);
    for (const node of hidden) {
      if (!visibleTitles.includes(node.title)) expect(text, `${where}: ${node.id}`).not.toContain(node.title);
    }
    for (const ch of GRAPH.chapters.filter((c) => !view.chapters.some((v) => v.id === c.id))) {
      expect(text, `${where}: ${ch.id}`).not.toContain(ch.camp);
      expect(text, `${where}: ${ch.id}`).not.toContain(ch.title);
    }
    const next = GRAPH.nodes.get(view.nextMain as string)?.title as string;
    expect(text, `${where}: next story mission`).not.toContain(next);
  }

  it.each(ALL_VIEWS)('renders nothing locked on the %s view, even with everything expanded', async (name) => {
    render(<App store={seeded(state)} />);
    await go(name);
    // How to do it comes from the lazily loaded guide: sweep it too.
    if (name === 'guide') await screen.findAllByRole('button', { name: 'How to do it' });
    await expandAll();
    expectNothingLocked(name);
    if (name !== 'guide') return;

    // Every other reached chapter's page too (Chapter I included), each with its missables card, all expanded.
    const user = userEvent.setup();
    const others = view.chapters.filter((c) => c.id !== view.current);
    expect(others.length).toBeGreaterThan(0);
    for (const ch of others) {
      // expandAll opens the header's sheets too: put the page back first.
      if ((document.querySelector('main') as HTMLElement).hidden) await user.keyboard('{Escape}');
      const picker = screen.getByRole('button', { name: 'Other chapters' });
      if (picker.getAttribute('aria-expanded') === 'false') await user.click(picker);
      await user.click(screen.getByRole('button', { name: ch.title }));
      await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
      expect(screen.getByRole('heading', { name: ch.title })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Can be lost in this chapter' })).toBeInTheDocument();
      await expandAll();
      expectNothingLocked(`guide, ${ch.id}`);
    }
  });

  it('never loads a gated guide or the memorial list before its gate is opened', async () => {
    render(<App store={seeded(state)} />);
    for (const name of ALL_VIEWS) {
      await go(name);
      await expandAll();
    }
    expect(imported).toEqual([]);
  });

  it.each([
    ['Chapter III', MID_C3_GATED],
    ['Chapter IV', MID_C4_GATED],
  ])('never loads a reached chapter’s gated guide on the Guide (%s reached)', async (_, reached) => {
    render(<App store={seeded(reached)} />);
    await go('guide');
    await expandAll();
    expect(screen.getByText('Your progress shows you have reached it.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'How to do it' })).toBeNull();
    expect(imported).toEqual([]);
  });

  it('keeps the next story mission’s name out of the DOM until tapped', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(state)} />);
    const next = GRAPH.nodes.get(view.nextMain as string)?.title as string;
    expect(domText()).not.toContain(next);

    await user.click(screen.getAllByRole('button', { name: 'Tap to show mission name' })[0] as HTMLElement);
    expect(domText()).toContain(next);
  });

  // Review Focus 2: the row is built from the view, so a locked guide is no obstacle (and stays unloaded).
  it.each(['pinned goal', 'search result'] as const)(
    'lands a %s on its row even when that chapter’s guide is locked',
    async (how) => {
      const user = userEvent.setup();
      const view = createView(GRAPH, MID_C3_GATED);
      const top = recommend(view, { limit: 1 })[0]?.node.id;
      // A finished step of the chapter (all but its next story mission is done here), so behind the finished fold too.
      const target = view.nodes.find(
        (n) => n.chapter === 'c3' && n.kind !== 'grave' && !n.isNextMain && n.id !== top,
      ) as VisibleNode;
      expect(target).toBeDefined();
      const store = seeded(MID_C3_GATED);
      if (how === 'pinned goal') store.setItem('rdr2_companion_ui', JSON.stringify({ pins: [`node:${target.id}`] }));
      render(<App store={store} />);
      await go('complete');
      if (how === 'pinned goal') {
        await user.click(screen.getByRole('button', { name: /^Pinned goals/ }));
        const goal = within(screen.getByRole('banner'))
          .getAllByRole('button')
          .find((b) => b.textContent?.includes(target.title) && !b.getAttribute('aria-label'));
        await user.click(goal as HTMLElement);
      } else {
        await searchAndPick(target.title);
      }
      await landedOn(target.title);
      expect(window.location.hash).toBe('#guide');
      expect(imported).toEqual([]);
    },
  );

  it('only searches what has been reached', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(state)} />);
    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    const search = screen.getByRole('searchbox');
    await user.type(search, 'Shady Belle');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing you have reached matches that.');
    await user.clear(search);
    await user.type(search, 'valentine');
    expect(screen.getByRole('status')).not.toHaveTextContent('Nothing');
  });
});

describe('the Chapter II guide, open by default', () => {
  /** Opens every disclosure and every piece of advice, quickly. */
  async function expandAllFast() {
    for (let round = 0; round < 6; round++) {
      const closed = [
        ...document.querySelectorAll<HTMLElement>('button[aria-expanded="false"]'),
        ...screen.queryAllByRole('button', { name: 'Show the best choice' }),
      ];
      if (closed.length === 0) return;
      await act(async () => {
        for (const b of closed) if (b.isConnected) fireEvent.click(b);
      });
    }
  }

  const c1Finale = GRAPH.byChapter.get('c1')?.filter((id) => GRAPH.nodes.get(id)?.kind === 'main').at(-1) as string;
  const points = [c1Finale, ...GRAPH.mainline.filter((id) => GRAPH.nodes.get(id)?.chapter === 'c2')];

  it.each(points)('names nothing the player has not reached, after %s', async (mainId) => {
    const state = stateThrough(mainId);
    const view = createView(GRAPH, state);
    const visibleTitles = view.nodes.map((n) => n.title).join('\n');
    render(<App store={seeded(state)} />);
    await go('guide');
    await expandAllFast();
    const text = domText();
    expect(text).not.toMatch(/(?:^|[^a-z0-9])(?:c[1-6]|e[12])\.[a-z]/);
    for (const node of GRAPH.nodes.values()) {
      if (view.byId.has(node.id) || PLACE_NAMED.has(node.id) || visibleTitles.includes(node.title)) continue;
      expect(text, node.id).not.toContain(node.title);
    }
    for (const ch of GRAPH.chapters.filter((c) => !view.chapters.some((v) => v.id === c.id))) {
      expect(text, ch.id).not.toContain(ch.camp);
      expect(text, ch.id).not.toContain(ch.title);
    }
    // The next story mission's name stays out of the page until tapped, guide text included.
    const next = view.nextMain ? GRAPH.nodes.get(view.nextMain)?.title : undefined;
    const others = view.nodes.filter((n) => n.id !== view.nextMain).map((n) => n.title).join('\n');
    if (next && !others.includes(next)) expect(text, `next: ${view.nextMain}`).not.toContain(next);
  });

  it('gives a step row the route’s “Before it” note and its pin', async () => {
    const state = stateThrough('c2.the-spines-of-america');
    render(<App store={seeded(state)} />);
    await go('guide');
    const view = createView(GRAPH, state);
    const waiting = view.nodes.find((n) => n.chapter === 'c2' && n.status === 'available' && n.wait && !n.isNextMain) as VisibleNode;
    const rowOf = (title: string) => screen.getAllByText(title).map((el) => el.closest('li')).find(Boolean) as HTMLElement;
    const row = rowOf(waiting.title);
    expect(within(row).getByText(`Before it: ${waiting.wait}`)).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: `Pin goal: ${waiting.title}` })).toBeInTheDocument();
  });

  it('keeps the route’s notes under a sealed title, and the guide behind the tap', async () => {
    const user = userEvent.setup();
    const point = GRAPH.mainline
      .filter((id) => GRAPH.nodes.get(id)?.chapter === 'c2')
      .map((id) => stateThrough(id))
      .find((st) => {
        const view = createView(GRAPH, st);
        const next = view.nodes.find((n) => n.isNextMain);
        // Listed under "Then", so not the step on the handbill.
        const top = recommend(view, { limit: 1 })[0];
        return next?.chapter === 'c2' && next.status === 'available' && Boolean(next.wait) && top?.node.id !== next.id;
      }) as CompanionState;
    expect(point).toBeDefined();
    const next = createView(GRAPH, point).nodes.find((n) => n.isNextMain) as VisibleNode;
    render(<App store={seeded(point)} />);
    await go('guide');
    const then = screen.getByRole('region', { name: 'Then' });
    const slipButton = within(then).getAllByRole('button', { name: 'Tap to show mission name' })[0] as HTMLElement;
    const row = slipButton.closest('li') as HTMLElement;
    expect(within(row).getByText(`Before it: ${next.wait}`)).toBeInTheDocument();
    expect(within(row).queryByRole('button', { name: 'How to do it' })).toBeNull();
    expect(row.textContent).not.toContain(next.title);
    await user.click(slipButton);
    expect(within(row).getByRole('button', { name: 'How to do it' })).toBeInTheDocument();
  });

  it('puts the strangers’ hint and the collection’s list inside How to do it', async () => {
    const user = userEvent.setup();
    const state = stateThrough('c2.the-first-shall-be-last');
    render(<App store={seeded(state)} />);
    await go('guide');
    const row = screen.getAllByText('A Test of Faith').map((el) => el.closest('li')).find(Boolean) as HTMLElement;
    expect(within(row).getByText('Start now, finish later')).toBeInTheDocument();
    expect(within(row).queryByText(/See all \d+ in Checklists/)).toBeNull();
    await user.click(within(row).getByRole('button', { name: 'How to do it' }));
    await user.click(within(row).getByRole('button', { name: 'See all 30 in Checklists' }));
    await waitFor(() => expect(window.location.hash).toBe('#complete'));
    // Straight to the full list, open.
    const bones = screen.getByRole('heading', { name: 'Dinosaur Bones' }).closest('div') as HTMLElement;
    await waitFor(() => expect(document.activeElement).toBe(bones));
    expect(screen.getAllByRole('button', { name: 'Hide the list' }).length).toBeGreaterThan(0);
  });

  it('explains the strangers’ map marker inside How to do it', async () => {
    const user = userEvent.setup();
    const state = stateThrough('c2.who-is-not-without-sin');
    render(<App store={seeded(state)} />);
    await go('guide');
    const row = screen.getAllByText('Smoking and Other Hobbies').map((el) => el.closest('li')).find(Boolean) as HTMLElement;
    expect(within(row).queryByText(/Strangers show as a white \?/)).toBeNull();
    await user.click(within(row).getByRole('button', { name: 'How to do it' }));
    expect(within(row).getByText(/Strangers show as a white \?/)).toBeInTheDocument();
  });
});

describe('spoiler gates', () => {
  const state = stateThrough('c2.good-honest-snake-oil');
  const view = createView(GRAPH, state);
  const visibleTitles = view.nodes.map((n) => n.title).join('\n');

  it('opens the next part only after the player confirms, and can lock it again', async () => {
    const user = userEvent.setup();
    const store = seeded(state);
    render(<App store={store} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(domText()).not.toContain('Chapter III');

    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    expect(domText()).not.toContain('Chapter III');
    await user.click(screen.getByRole('button', { name: 'Next part' }));
    expect(screen.getByRole('heading', { name: 'The next part is locked' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open the guide…' }));
    await user.click(screen.getByRole('button', { name: 'Keep it locked' }));
    expect(imported).toEqual([]);

    await user.click(screen.getByRole('button', { name: 'Open the guide…' }));
    await user.click(screen.getByRole('button', { name: 'Yes, open it' }));
    expect(await screen.findByRole('heading', { name: 'Chapter III' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
    expect(imported).toEqual(['c3']);
    const saved = JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;
    expect(Object.keys(saved.unlocked)).toEqual(['c3']);

    // Only the most recently opened part can be locked, and locking it hides it at once.
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Lock this part again' }));
    expect(screen.queryByRole('heading', { name: 'Chapter III' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(domText()).not.toContain('Chapter III');
    const relocked = JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;
    expect(relocked.unlocked).toEqual({});
  });

  it('shows nothing past the open gates', async () => {
    render(<App store={seeded({ ...state, unlocked: { c3: 1 } })} />);
    const later = new Set(GRAPH.chapters.filter((c) => !['c1', 'c2', 'c3'].includes(c.id)).map((c) => c.id));
    for (const name of ALL_VIEWS) {
      await go(name);
      if (name === 'guide') {
        await userEvent.setup().click(screen.getByRole('button', { name: 'Other chapters' }));
        await userEvent.setup().click(screen.getByRole('button', { name: 'Chapter III' }));
        await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
      }
      await expandAll();
      const text = domText();
      expect(text).not.toMatch(/(?:^|[^a-z0-9])(?:c[1-6]|e[12])\.[a-z]/);
      // The opened part may name its own missions (the player agreed to that);
      // nothing from a part still behind its gate may appear.
      for (const node of GRAPH.nodes.values()) {
        if (!later.has(node.chapter) || visibleTitles.includes(node.title) || PLACE_NAMED.has(node.id)) continue;
        expect(text, `${name}: ${node.id}`).not.toContain(node.title);
      }
      for (const ch of GRAPH.chapters.filter((c) => later.has(c.id))) {
        expect(text, `${name}: ${ch.id}`).not.toContain(ch.camp);
        expect(text, `${name}: ${ch.id}`).not.toContain(ch.title);
      }
    }
    expect(imported.filter((m) => m !== 'c3')).toEqual([]);
  });

  it('keeps an unreached step’s name off its row until tapped', async () => {
    const user = userEvent.setup();
    render(<App store={seeded({ ...state, unlocked: { c3: 1 } })} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Chapter III' }));
    await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
    // Opened ahead of the story, the chapter's whole order shows, every step sealed.
    expect(screen.getByRole('button', { name: 'Look ahead' })).toHaveAttribute('aria-expanded', 'true');
    const order = screen.getByRole('region', { name: 'Then' });
    const rows = within(order).queryAllByRole('listitem');
    const first = GRAPH.byChapter.get('c3')?.[0] as string;
    const title = GRAPH.nodes.get(first)?.title as string;
    for (const row of rows) expect(row.textContent).not.toContain(title);
    const buttons = within(order).queryAllByRole('button', { name: /^Tap to show/ });
    if (buttons.length === 0) return; // the guide has no steps yet
    const row = (buttons[0] as HTMLElement).closest('li') as HTMLElement;
    await user.click(buttons[0] as HTMLElement);
    expect(row.textContent).toContain(title);
  });
});

describe('old addresses', () => {
  it.each(['next', 'route', 'audit'])('#%s opens the Guide', async (old) => {
    window.location.hash = `#${old}`;
    render(<App store={seeded(MID_C2)} />);
    expect(await screen.findByRole('heading', { name: 'Then' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#guide');
  });
});

describe('the Guide screen', () => {
  // Runs after the gate tests above, which count the first import of each guide module.
  const STORY_ONLY: CompanionState = {
    ...createEmptyState(1),
    completed: Object.fromEntries(GRAPH.mainline.map((id) => [id, 1])),
  };
  const HEADLINES = /^(Before it’s gone|Worth doing now|Remember your choice|Next in the story|Free time|Start a collection)$/;
  const findBill = () => screen.queryByRole('region', { name: HEADLINES });
  const theBill = () => {
    const bill = findBill();
    expect(bill, 'the handbill').not.toBeNull();
    return bill as HTMLElement;
  };
  const then = () => screen.getByRole('region', { name: 'Then' });
  const saved = (store: MemoryStore) => JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;

  it('opens on the chapter you are in, with what to do now and how', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(EARLY_C2)} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(screen.getByText('You are here')).toBeInTheDocument();
    const bill = screen.getByRole('region', { name: 'Next in the story' });
    // Sealed: where it starts and how to do it could give the mission away.
    expect(within(bill).queryByText('Where to find it')).toBeNull();
    expect(within(bill).queryByRole('button', { name: 'How to do it' })).toBeNull();

    await user.click(within(bill).getByRole('button', { name: 'Tap to show mission name' }));
    expect(within(bill).getByText('Where to find it')).toBeInTheDocument();
    await user.click(within(bill).getByRole('button', { name: 'How to do it' }));
    expect(within(bill).getByRole('heading', { name: 'Tactics' })).toBeInTheDocument();
  });

  it('never lists the handbill’s step again under Then', async () => {
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    const user = userEvent.setup();
    const name = within(theBill()).getByRole('button', { name: /^Mark done: / }).getAttribute('aria-label') as string;
    // Not behind the finished fold, and not among the steps ahead either.
    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    await user.click(screen.getByRole('button', { name: 'Look ahead' }));
    expect(within(theBill()).getAllByRole('button', { name })).toHaveLength(1);
    expect(within(then()).queryAllByRole('button', { name })).toHaveLength(0);
  });

  it('folds finished steps away and keeps a step ticked on screen where it is', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    const finished = () => within(then()).queryAllByRole('button', { name: /^Mark not done: / }).length;
    const before = finished();
    const fold = within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ });
    const label = fold.textContent;
    const tucked = Number(/\d+/.exec(label ?? '')?.[0]);

    const tick = within(then())
      .getAllByRole('button', { name: /^Mark done: / })
      .find((b) => !/^Mark done: Story mission/.test(b.getAttribute('aria-label') ?? '')) as HTMLElement;
    const name = (tick.getAttribute('aria-label') ?? '').replace('Mark done: ', '');
    const row = tick.closest('li') as HTMLElement;
    await user.click(tick);
    expect(within(row).getByRole('button', { name: `Mark not done: ${name}` })).toBeInTheDocument();
    expect(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }).textContent).toBe(label);

    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    expect(finished()).toBe(before + 1 + tucked);
  });

  it('folds every finished step before the first open one, leaving unticked errands in place', async () => {
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    const fold = within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ });
    expect(Number(/\d+/.exec(fold.textContent ?? '')?.[0])).toBeGreaterThan(3);
    // Before it is opened, no finished step is listed under "Then"...
    expect(within(then()).queryAllByRole('button', { name: /^Mark not done: / })).toHaveLength(0);
    // ...but an unticked errand before the first open step still is, ahead of that step.
    const rows = within(then()).getAllByRole('listitem');
    const firstOpenStep = rows.findIndex((r) => within(r).queryByRole('button', { name: /^Mark done: (?!Stop and do this)/ }));
    expect(firstOpenStep).toBeGreaterThan(0);
    expect(within(rows[0] as HTMLElement).getByText('Stop and do this')).toBeInTheDocument();
  });

  it('keeps steps you have not reached out of the page until you look ahead, and sealed after', async () => {
    const user = userEvent.setup();
    const view = createView(GRAPH, MID_C2);
    const visibleTitles = view.nodes.map((n) => n.title).join('\n');
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    expect(screen.queryByText('Not reached yet')).toBeNull();
    const line = screen.getByText(/^\d+ more steps unlock as you go\.$/);
    const count = Number(/^\d+/.exec(line.textContent ?? '')?.[0]);
    expect(count).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Look ahead' }));
    expect(screen.getAllByText('Not reached yet')).toHaveLength(count);
    const text = domText();
    for (const node of GRAPH.nodes.values()) {
      if (view.byId.has(node.id) || PLACE_NAMED.has(node.id) || visibleTitles.includes(node.title)) continue;
      expect(text, node.id).not.toContain(node.title);
    }
  });

  it('shows Chapter I’s steps from Other chapters, and comes back', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Chapter I' }));
    expect(screen.getByRole('heading', { name: 'Chapter I' })).toBeInTheDocument();
    expect(findBill()).toBeNull();
    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    expect(within(then()).getAllByRole('button', { name: /^Mark not done: / }).length).toBeGreaterThan(2);

    await user.click(screen.getByRole('button', { name: 'Back to where you are' }));
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(findBill()).not.toBeNull();
  });

  it('carries each chapter’s missables check and the gang and camp folds', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'Can be lost in this chapter' })).toBeInTheDocument();
    for (const fold of [/^With the gang \(\d+ of \d+\)$/, /^Camp requests \(\d+ of \d+\)$/]) {
      const button = screen.getByRole('button', { name: fold });
      expect(button).toHaveAttribute('aria-expanded', 'false');
      await user.click(button);
      const rows = within(button.parentElement as HTMLElement).getAllByRole('listitem');
      expect(rows.length).toBeGreaterThan(0);
      expect(within(rows[0] as HTMLElement).getByRole('button', { name: 'Details' })).toBeInTheDocument();
    }

    // Chapter I has its own check, and no gang or camp folds.
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Chapter I' }));
    expect(screen.getByRole('heading', { name: 'Can be lost in this chapter' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^With the gang/ })).toBeNull();
  });

  it('says the story is done and still hands out what is left', async () => {
    const user = userEvent.setup();
    const last = createView(GRAPH, STORY_ONLY).chapters.at(-1)?.title as string;
    const { unmount } = render(<App store={seeded(STORY_ONLY)} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: last })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The story is done' })).toBeInTheDocument();
    expect(screen.queryByText('You are here')).toBeNull();
    const first = within(theBill()).getByRole('button', { name: /^Mark done: / });
    const name = first.getAttribute('aria-label');
    await user.click(first);
    expect(within(theBill()).getByRole('button', { name: /^Mark done: / }).getAttribute('aria-label')).not.toBe(name);
    unmount();

    // Every step ticked and every choice recorded: nothing left to hand out.
    const decisions = Object.fromEntries(
      [...GRAPH.decisions.values()].map((d) => [d.def.id, { option: d.def.options[0]?.id as string, at: 1 }]),
    );
    const everything = { ...STORY_ONLY, completed: Object.fromEntries(GRAPH.order.map((id) => [id, 1])), decisions };
    render(<App store={seeded(everything)} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'The story is done' })).toBeInTheDocument();
    expect(findBill()).toBeNull();
  });

  it('follows you into the next chapter when the story moves on', async () => {
    const user = userEvent.setup();
    const at = GRAPH.mainline.indexOf(firstMainOf('c3'));
    render(<App store={seeded(stateThrough(GRAPH.mainline[at - 2] as string))} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    for (let i = 0; i < 60 && !screen.queryByRole('heading', { name: 'Chapter III' }); i++) {
      await user.click(within(theBill()).getByRole('button', { name: /^Mark done: / }));
    }
    expect(screen.getByRole('heading', { name: 'Chapter III' })).toBeInTheDocument();
    expect(screen.getByText('Your progress shows you have reached it.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open the guide' })).toBeInTheDocument();
  });

  it('says when nothing else is listed under Then', async () => {
    // A new game: the one step there is sits on the handbill.
    render(<App store={new MemoryStore()} />);
    await go('guide');
    expect(within(theBill()).getByRole('button', { name: /^Mark done: / })).toBeInTheDocument();
    expect(within(then()).queryAllByRole('listitem')).toHaveLength(0);
    expect(within(then()).getByText('Nothing else to do here yet.')).toBeInTheDocument();
    expect(screen.queryByText('Nothing here matches your filters.')).toBeNull();
  });

  it('says whether the steps still open are in one earlier chapter or several', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App store={seeded(without(MID_C4_GATED, [openSideStep('c2')]))} />);
    await go('guide');
    expect(screen.getByRole('button', { name: '1 step still open in an earlier chapter' })).toBeInTheDocument();
    unmount();

    render(<App store={seeded(without(MID_C4_GATED, [openSideStep('c2'), openSideStep('c3')]))} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: '2 steps still open in earlier chapters' }));
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
  });

  describe('missable gang activities and camp requests in the missables check', () => {
    const missableExtras = async () => {
      const guide = await loadGuide('c2', {});
      return {
        gang: guide.companions.filter((c) => c.missable).length,
        requests: guide.campRequests.filter((r) => r.missable).length,
        ids: [
          ...guide.companions.filter((c) => c.missable).map((c) => guideExtraId('c2', 'companion', c.id)),
          ...guide.campRequests.filter((r) => r.missable).map((r) => guideExtraId('c2', 'request', r.id)),
        ],
      };
    };
    const card = (heading: HTMLElement) => heading.closest('section') as HTMLElement;
    const lostCard = () => card(screen.getByRole('heading', { name: 'Can be lost in this chapter' }));

    it('keeps the chapter’s check from saying all clear while they are unticked', async () => {
      const user = userEvent.setup();
      const { gang, requests } = await missableExtras();
      expect(gang).toBeGreaterThan(1);
      expect(requests).toBeGreaterThan(1);
      render(<App store={seeded(MID_C2)} />);
      await go('guide');
      expect(lostCard()).not.toHaveTextContent('All clear');
      expect(within(lostCard()).getByText('No missable route steps left.')).toBeInTheDocument();
      expect(
        within(lostCard()).getByText(
          `Also missable, in the folds above: ${gang} gang activities, ${requests} camp requests.`,
        ),
      ).toBeInTheDocument();

      // Ticking every missable one, fold by fold, brings the all-clear back.
      await user.click(screen.getByRole('button', { name: /^With the gang/ }));
      await user.click(screen.getByRole('button', { name: /^Camp requests/ }));
      for (let i = 0; i < 40; i++) {
        const row = screen.queryAllByText(/^Missable: /)[0]?.closest('li');
        if (!row) break;
        await user.click(within(row).getAllByRole('button', { name: /^Mark done: / })[0] as HTMLElement);
        if (i === gang - 1) {
          // Only the camp requests are left: the gang part of the line goes.
          expect(within(lostCard()).getByText(`Also missable, in the folds above: ${requests} camp requests.`)).toBeInTheDocument();
        }
      }
      expect(within(lostCard()).getByText('All clear: nothing missable left in this chapter.')).toBeInTheDocument();
      expect(lostCard()).not.toHaveTextContent('Also missable');
      expect(lostCard()).not.toHaveTextContent('No missable route steps left.');
    });

    it('carries the same line on the last-chance card at the point of no return', async () => {
      const { gang, requests, ids } = await missableExtras();
      const lastChance = () => card(screen.getByText('Pre-finale missables audit'));
      const { unmount } = render(<App store={seeded(C2_LAST_CHANCE)} />);
      await go('guide');
      expect(lastChance()).not.toHaveTextContent('All clear');
      expect(within(lastChance()).getByText('No missable route steps left.')).toBeInTheDocument();
      expect(
        within(lastChance()).getByText(`Also missable, in the folds below: ${gang} gang activities, ${requests} camp requests.`),
      ).toBeInTheDocument();
      unmount();

      const checks = Object.fromEntries(ids.map((id) => [id, 1]));
      render(<App store={seeded({ ...C2_LAST_CHANCE, checks })} />);
      await go('guide');
      expect(within(lastChance()).getByText('All clear: nothing missable left in this chapter.')).toBeInTheDocument();
      expect(lastChance()).not.toHaveTextContent('Also missable');
    });
  });

  it('keeps the handbill and says so when filters hide every row', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    await user.click(screen.getByRole('button', { name: 'Only graves' }));
    await user.click(screen.getByRole('button', { name: 'Missables only' }));
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText('Nothing here matches your filters.')).toBeInTheDocument();
    expect(within(theBill()).getByRole('button', { name: /^Mark done: / })).toBeInTheDocument();
    const banner = screen.getByText('Filtered:').closest('[role="status"]') as HTMLElement;
    await user.click(within(banner).getByRole('button', { name: 'Clear' }));
    expect(screen.queryByText('Nothing here matches your filters.')).toBeNull();
  });

  it('puts the choice on the handbill when the next thing is to record one', async () => {
    const user = userEvent.setup();
    const state = GRAPH.mainline
      .map((id) => stateThrough(id))
      .find((st) => {
        const top = recommend(createView(GRAPH, st), { limit: 1 })[0];
        return top?.reason === 'decision' && top.node.status === 'done';
      }) as CompanionState;
    expect(state).toBeDefined();
    const decision = recommend(createView(GRAPH, state), { limit: 1 })[0]?.node.decision;
    if (!decision) throw new Error('no decision on the handbill');
    const store = seeded(state);
    render(<App store={store} />);
    await go('guide');
    const group = within(theBill()).getByRole('group', { name: decision.prompt });
    expect(within(theBill()).queryByRole('button', { name: /^Mark done/ })).toBeNull();
    await user.click(within(group).getAllByRole('button')[0] as HTMLElement);
    expect(saved(store).decisions[decision.id]?.option).toBe(decision.options[0]?.id);
    expect(within(theBill()).queryByRole('group', { name: decision.prompt })).toBeNull();
  });

  it('shows a reached chapter’s steps and a one-tap gate while its guide is locked', async () => {
    const user = userEvent.setup();
    const store = seeded(MID_C3_GATED);
    const view = createView(GRAPH, MID_C3_GATED);
    render(<App store={store} />);
    await go('guide');
    // The page's heading (the last-chance card below it names the chapter too).
    expect(screen.getAllByRole('heading', { name: 'Chapter III' })[0]).toHaveClass('text-[30px]');
    expect(screen.getByText('Your progress shows you have reached it.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'How to do it' })).toBeNull();
    // Its steps, from the view: the chapter's finished steps are listed, behind the fold.
    const finished = view.nodes.find((n) => n.chapter === 'c3' && n.status === 'done' && n.kind !== 'grave');
    if (!finished) throw new Error('no finished step in Chapter III to look for');
    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    expect(within(then()).getAllByText(finished.title).length).toBeGreaterThan(0);
    // The line of the earlier gated guide test: no import before the tap (see above). The tap opens it.
    await user.click(screen.getByRole('button', { name: 'Open the guide' }));
    await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
    // Nearly all of the chapter is finished here, so its rows (and their how-to) are behind the fold.
    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    expect(within(then()).getAllByRole('button', { name: 'How to do it' }).length).toBeGreaterThan(0);
    expect(imported).toContain('c3');
    expect(Object.keys(saved(store).unlocked)).toEqual(['c3']);
  });

  it('opens every reached part up to here with one tap, and nothing past it', async () => {
    const user = userEvent.setup();
    const store = seeded(MID_C4_GATED);
    render(<App store={store} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: GRAPH.chapters.find((c) => c.id === 'c4')?.title })).toBeInTheDocument();
    expect(imported).not.toContain('c4');
    await user.click(screen.getByRole('button', { name: 'Open the guide up to here' }));
    await waitFor(() => expect(imported).toEqual(['c3', 'c4']));
    expect(Object.keys(saved(store).unlocked).sort()).toEqual(['c3', 'c4']);
    expect((await screen.findAllByRole('button', { name: 'How to do it' })).length).toBeGreaterThan(0);
  });

  it('falls back to where you are when the page you chose is gone', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Next part' }));
    await user.click(screen.getByRole('button', { name: 'Open the guide…' }));
    await user.click(screen.getByRole('button', { name: 'Yes, open it' }));
    expect(await screen.findByRole('heading', { name: 'Chapter III' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
    expect(screen.getByRole('button', { name: 'Back to where you are' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Lock this part again' }));
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(findBill()).not.toBeNull();
  });

  it('says where a leftover on the handbill comes from', async () => {
    const user = userEvent.setup();
    const store = new MemoryStore();
    render(<App store={store} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Part 4' }));
    await user.click(screen.getByRole('button', { name: 'Catch up to part 4' }));
    await waitFor(() => expect(screen.queryByText('Loading the guide…')).toBeNull());
    // The catch-up card stays while the page follows the player into part 4.
    expect(screen.getByRole('heading', { name: 'Caught up' })).toBeInTheDocument();
    const view = createView(GRAPH, saved(store));
    expect(screen.getByRole('heading', { name: view.chapters.find((c) => c.id === view.current)?.title })).toBeInTheDocument();
    const top = recommend(view, { limit: 1 })[0];
    expect(top?.node.chapter).not.toBe(view.current);
    const from = view.chapters.find((c) => c.id === top?.node.chapter)?.title as string;
    expect(within(theBill()).getByText(`Left over from ${from}`)).toBeInTheDocument();

    // And the page says how much is still open in earlier chapters, and goes there.
    await user.click(screen.getByRole('button', { name: /^\d+ steps? still open in (an earlier chapter|earlier chapters)$/ }));
    expect(screen.queryByRole('heading', { name: view.chapters.find((c) => c.id === view.current)?.title })).toBeNull();
    expect(screen.getByRole('button', { name: 'Back to where you are' })).toBeInTheDocument();
  });
});

describe('jumps into the Guide', () => {
  const then = () => screen.getByRole('region', { name: 'Then' });
  const finishedFold = () => within(then()).queryByRole('button', { name: /^Show \d+ finished steps$/ });

  it('lands a search result that is behind the finished fold on its row', async () => {
    const title = 'Smoking and Other Hobbies';
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    expect(finishedFold()).not.toBeNull();
    expect(within(then()).queryByText(title)).toBeNull();
    await searchAndPick(title);
    const row = await landedOn(title);
    expect(finishedFold()).toBeNull();
    expect(within(row).getByRole('button', { name: 'How to do it' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('keeps a row a jump landed on listed while the filters would hide it, until they change', async () => {
    const user = userEvent.setup();
    const title = 'Smoking and Other Hobbies';
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    await user.click(screen.getByRole('button', { name: 'Only graves' }));
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText('Filtered:')).toBeInTheDocument();
    // The search button now says how many filters are on.
    await user.click(screen.getByRole('button', { name: /^Search and filter/ }));
    await user.type(screen.getByRole('searchbox'), title);
    const sheet = screen.getByRole('region', { name: 'Search and filter' });
    const hit = within(sheet)
      .getAllByRole('button')
      .find((b) => b.querySelector('.font-semibold')?.textContent === title);
    await user.click(hit as HTMLElement);
    await landedOn(title);
    // Still filtered: the stranger is listed only because the player jumped to it.
    expect(screen.getByText('Filtered:')).toBeInTheDocument();
    expect(within(then()).getByText(title)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Search and filter/ }));
    await user.click(screen.getByRole('button', { name: 'Missables only' }));
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(within(then()).queryByText(title)).toBeNull();
  });

  it.each([
    // Its step before it is not reached yet, so only Look ahead lists it. (A route step outside the
    // view has no map pin, and no search result or pinned goal either: an errand is what can be there.)
    ['an errand you have not reached', 'Hunt perfect pelts for Pearson’s satchels', 'Look ahead'],
    ['a gang activity', 'Bison hunt in the Heartlands', /^With the gang \(/],
  ] as const)('lands the map’s “Open in the guide” on %s, opening what is in the way', async (_, title, fold) => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('map');
    await user.click(screen.getByRole('button', { name: /^List every pin shown/ }));
    const pin = screen.getAllByText(title, { selector: '.font-semibold' })[0]?.closest('li') as HTMLElement;
    await user.click(within(pin).getByRole('button', { name: 'Open in the guide' }));
    const row = await landedOn(title);
    expect(window.location.hash).toBe('#guide');
    expect(screen.getByRole('button', { name: fold })).toHaveAttribute('aria-expanded', 'true');
    expect(within(row).getByRole('button', { name: 'Details' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('lands a jump to the step on the handbill on the handbill', async () => {
    const user = userEvent.setup();
    const top = recommend(createView(GRAPH, MID_C2), { limit: 1 })[0]?.node as VisibleNode;
    // The next story mission here: the goal and the bill both go by its kind until tapped.
    const name = top.isNextMain ? `Story mission ${GRAPH.mainNumber.get(top.id)}` : top.title;
    const store = seeded(MID_C2);
    store.setItem('rdr2_companion_ui', JSON.stringify({ pins: [`node:${top.id}`], pinsOpen: true }));
    render(<App store={store} />);
    await go('complete');
    const goal = within(screen.getByRole('banner'))
      .getAllByRole('button')
      .find((b) => b.textContent?.includes(name) && !b.getAttribute('aria-label'));
    await user.click(goal as HTMLElement);
    const bill = await landedOn(name, 'SECTION');
    expect(within(bill).getByRole('button', { name: `Mark done: ${name}` })).toBeInTheDocument();
  });

  it('takes a jump to a step in another chapter to that chapter’s page, where it is a row', async () => {
    const title = GRAPH.nodes.get('c1.outlaws-from-the-west')?.title as string;
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await searchAndPick(title);
    await landedOn(title);
    expect(screen.getByRole('heading', { name: 'Chapter I' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to where you are' })).toBeInTheDocument();
  });

  it('comes back to the current chapter when the Guide tab is tapped', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: 'Chapter I' }));
    expect(screen.getByRole('heading', { name: 'Chapter I' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Guide' }));
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Then' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back to where you are' })).toBeNull();
  });
});

describe('map drawers', () => {
  const state = stateThrough('c2.good-honest-snake-oil');

  it.each([
    ['Open in checklists', 'Checklists'],
    ['Open in the guide', 'Guide'],
    ['Open in hunting', 'Checklists'],
  ] as const)('“%s” jumps to the entry and focuses it', async (action, tab) => {
    const user = userEvent.setup();
    render(<App store={seeded(state)} />);
    await go('map');
    for (const layer of ['Collectibles', 'Trappers & fences']) {
      const chip = screen.getByRole('button', { name: new RegExp(`^${layer}`) });
      if (chip.getAttribute('aria-pressed') === 'false') await user.click(chip);
    }
    await user.click(screen.getByRole('button', { name: /^List every pin shown/ }));
    const button = screen.getAllByRole('button', { name: action })[0] as HTMLElement;
    const row = button.closest('li') as HTMLElement;
    const label = row.querySelector('.font-semibold')?.textContent ?? '';
    await user.click(button);

    await waitFor(() => expect(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page'));
    // A row, or the handbill when the step is the one to do now.
    await waitFor(() => expect(['LI', 'SECTION']).toContain(document.activeElement?.tagName));
    expect(document.activeElement?.textContent).toContain(label);
  });

  it('ticking an item in a drawer takes its pin off the map', async () => {
    const user = userEvent.setup();
    const store = seeded(state);
    render(<App store={store} />);
    await go('map');
    await user.click(screen.getByRole('button', { name: /^List every pin shown/ }));
    const tick = screen.getAllByRole('button', { name: /^Mark done: / })[0] as HTMLElement;
    const name = (tick.getAttribute('aria-label') ?? '').replace('Mark done: ', '');
    const before = screen.getByRole('button', { name: /^List every pin shown/ }).textContent;
    await user.click(tick);
    expect(screen.getByRole('button', { name: /^List every pin shown/ }).textContent).not.toBe(before);
    expect(screen.queryByRole('button', { name: `Mark done: ${name}` })).toBeNull();
  });
});

describe('mobile rules', () => {
  it.each(ALL_VIEWS)('gives every interactive element on the %s view a 44 × 44 px target', async (name) => {
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    await go(name);
    await expandAll();
    const interactive = document.querySelectorAll<HTMLElement>(
      'button, a[href], input:not([aria-hidden="true"]), textarea, select, summary',
    );
    expect(interactive.length).toBeGreaterThan(0);
    for (const el of interactive) expect(el.className, el.outerHTML.slice(0, 120)).toMatch(/(^|\s)tap(\s|$)/);
  });

  it('never locks the document’s scroll', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    for (const name of ALL_VIEWS) {
      await go(name);
      const firstButton = screen.queryAllByRole('button')[0];
      if (firstButton) await user.click(firstButton);
      expect(document.body.style.overflow).toBe('');
      expect(document.documentElement.style.overflow).toBe('');
    }
  });
});

describe('progress', () => {
  it('saves a tick straight to rdr2_companion_state', async () => {
    const user = userEvent.setup();
    const store = new MemoryStore();
    render(<App store={store} />);
    await user.click(screen.getByRole('button', { name: 'Mark done: Story mission 1' }));
    const saved = JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;
    expect(Object.keys(saved.completed)).toEqual(['c1.outlaws-from-the-west']);
  });

  it('imports a v1 backup by paste and moves the guide on to Chapter II', async () => {
    const user = userEvent.setup();
    render(<App store={new MemoryStore()} />);
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    await user.click(screen.getByRole('textbox'));
    await user.paste(JSON.stringify(V1_PAGE_DEFAULT));
    await user.click(screen.getByRole('button', { name: 'Review pasted backup' }));
    await user.click(screen.getByRole('button', { name: 'Merge into my progress' }));
    expect(screen.getByText(/Imported a version 1 backup: 7 new steps/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByText('You are here')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
  });

  it('upgrades a legacy value found in storage on first load', () => {
    const store = new MemoryStore();
    store.setItem(STORAGE_KEY, JSON.stringify(V1_PAGE_DEFAULT));
    render(<App store={store} />);
    expect(store.getItem(`${STORAGE_KEY}.legacy-v1`)).toBe(JSON.stringify(V1_PAGE_DEFAULT));
    expect(screen.getByText('Chapter II')).toBeInTheDocument();
  });
});

describe('backup and restore', () => {
  it('shows what a v3 backup would change before writing anything, then merges it', async () => {
    const user = userEvent.setup();
    const store = new MemoryStore();
    render(<App store={store} />);
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    await user.click(screen.getByRole('textbox'));
    await user.paste(JSON.stringify(V3_BACKUP));
    await user.click(screen.getByRole('button', { name: 'Review pasted backup' }));

    const diff = screen.getByRole('region', { name: 'Before you restore' });
    expect(diff).toHaveTextContent('A version 3 backup, last saved 12/12/2025');
    const steps = Object.keys(V3_BACKUP.progress).length;
    expect(within(diff).getByText('Steps done').nextElementSibling).toHaveTextContent(`0 → ${steps} +${steps}`);
    expect(within(diff).getByText(/counters go up/)).toBeInTheDocument();
    // Nothing is written until the player confirms.
    expect(store.getItem(STORAGE_KEY)).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Merge into my progress' }));
    const saved = JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;
    expect(Object.keys(saved.completed).sort()).toEqual(Object.keys(V3_BACKUP.progress).sort());
    expect(saved.counters['cigarette-cards']).toBe(12);
    expect(screen.queryByRole('region', { name: 'Before you restore' })).toBeNull();
  });

  it('can cancel a restore after seeing the difference', async () => {
    const user = userEvent.setup();
    const store = new MemoryStore();
    render(<App store={store} />);
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    await user.click(screen.getByRole('textbox'));
    await user.paste(JSON.stringify(V3_BACKUP));
    await user.click(screen.getByRole('button', { name: 'Review pasted backup' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('region', { name: 'Before you restore' })).toBeNull();
    expect(store.getItem(STORAGE_KEY)).toBeNull();
  });

  it('explains a paste that is not a backup', async () => {
    const user = userEvent.setup();
    render(<App store={new MemoryStore()} />);
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    await user.click(screen.getByRole('textbox'));
    await user.paste('not a backup');
    await user.click(screen.getByRole('button', { name: 'Review pasted backup' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});

describe('sheets', () => {
  it('sets the screen aside while open, and Escape or Close brings it back', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    const main = document.querySelector('main') as HTMLElement;
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    expect(main).not.toBeVisible();
    expect(screen.getByRole('heading', { name: 'Backup and restore' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(main).toBeVisible();
    expect(screen.getByRole('button', { name: 'Backup and restore' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    // Search takes focus at once, so the player can start typing.
    expect(screen.getByRole('searchbox')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(main).toBeVisible();
    expect(document.body.style.overflow).toBe('');
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('filters the Guide’s steps from the sheet and says so on the screen', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('guide');
    const then = () => screen.getByRole('region', { name: 'Then' });
    const ticked = () => within(then()).queryAllByRole('button', { name: /^Mark not done: / }).length;
    // The finished steps at the top of the chapter start folded away.
    expect(ticked()).toBe(0);
    await user.click(within(then()).getByRole('button', { name: /^Show \d+ finished steps$/ }));
    expect(ticked()).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    await user.click(screen.getByRole('button', { name: 'Hide finished' }));
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(ticked()).toBe(0);
    expect(screen.getByRole('button', { name: 'Search and filter (1 on)' })).toBeInTheDocument();
    const banner = screen.getByText('Filtered:').closest('[role="status"]') as HTMLElement;
    await user.click(within(banner).getByRole('button', { name: 'Clear' }));
    expect(ticked()).toBeGreaterThan(0);
  });

  it('jumps from a search result to the step and makes it glow', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(MID_C2)} />);
    await go('complete');
    await user.click(screen.getByRole('button', { name: 'Search and filter' }));
    await user.type(screen.getByRole('searchbox'), 'valentine');
    const sheet = screen.getByRole('region', { name: 'Search and filter' });
    const first = within(within(sheet).getAllByRole('list')[0] as HTMLElement).getAllByRole('button')[0] as HTMLElement;
    const label = first.querySelector('.font-semibold')?.textContent ?? '';
    await user.click(first);
    // A row in the Guide, or the handbill when the step is the one to do now.
    await landedOn(label, 'either');
  });
});

describe('catching up', () => {
  it('welcomes a new player and catches them up by part number, with an undo', async () => {
    const user = userEvent.setup();
    const store = new MemoryStore();
    render(<App store={store} />);
    expect(screen.getByRole('heading', { name: 'New here?' })).toBeInTheDocument();
    // Later parts are numbers only: no chapter titles or camps before they are reached.
    const text = domText();
    for (const ch of GRAPH.chapters.slice(1)) {
      expect(text, ch.id).not.toContain(ch.title);
      expect(text, ch.id).not.toContain(ch.camp);
    }
    expect(screen.getByRole('button', { name: 'Pick a part first' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Part 3' }));
    await user.click(screen.getByRole('button', { name: 'Catch up to part 3' }));

    expect(screen.getByRole('status')).toHaveTextContent(/steps ticked\. You are at the start of part 3/);
    const chapter3 = GRAPH.chapters[2];
    expect(screen.getByRole('heading', { name: chapter3?.title })).toBeInTheDocument();
    const saved = JSON.parse(store.getItem(STORAGE_KEY) ?? '{}') as CompanionState;
    expect(Object.keys(saved.unlocked)).toContain('c3');

    await user.click(screen.getByRole('button', { name: 'Undo the catch-up' }));
    expect(screen.getByRole('heading', { name: GRAPH.chapters[0]?.title })).toBeInTheDocument();
    expect(JSON.parse(store.getItem(STORAGE_KEY) ?? '{}')).toMatchObject({ completed: {}, unlocked: {} });
  });

  it('offers only the parts after the one the player is in', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    expect(screen.queryByRole('heading', { name: 'New here?' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Backup and restore' }));
    const parts = within(screen.getByRole('group', { name: 'The part you are in now' })).getAllByRole('button');
    expect(parts.map((b) => b.textContent)).toEqual(
      GRAPH.chapters.filter((c) => c.order > 2).map((c) => `Part ${c.order}`),
    );
  });
});

describe('tabs', () => {
  const sections = () => screen.getByRole('navigation', { name: 'Sections' });

  it('has three: Guide, Checklists and Map', () => {
    render(<App store={seeded(createEmptyState(1))} />);
    expect(within(sections()).getAllByRole('link').map((a) => a.textContent)).toEqual(['Guide', 'Checklists', 'Map']);
    expect(screen.queryByRole('navigation', { name: 'Guide sections' })).toBeNull();
  });

  it('opens Checklists on an index and each list from it, with a way back', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(createEmptyState(1))} />);
    await go('lists');
    for (const name of ['100% checklists', 'Hunting and crafting', 'Challenges']) {
      const row = screen.getByRole('link', { name: new RegExp(`^${name}`) });
      expect(row.textContent, name).toMatch(/\d+ of \d+|Opens with the next part/);
    }
    expect(within(sections()).getByRole('link', { name: 'Checklists' })).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('link', { name: /^Challenges/ }));
    expect(window.location.hash).toBe('#challenges');
    expect(within(sections()).getByRole('link', { name: 'Checklists' })).toHaveAttribute('aria-current', 'page');
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Checklists' }));
    expect(window.location.hash).toBe('#lists');
    expect(screen.getByRole('heading', { name: 'Checklists' })).toBeInTheDocument();
  });

  it('names nothing from a part that is not open on the index', async () => {
    render(<App store={seeded(createEmptyState(1))} />);
    await go('lists');
    const text = domText();
    for (const s of SECTIONS) {
      if (isChapterOpen(createEmptyState(1).unlocked, s.unlock)) continue;
      expect(text, s.title).not.toContain(s.title);
    }
  });
});

describe('pinned goals', () => {
  it('shows no pinned strip until something is pinned', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.good-honest-snake-oil'))} />);
    expect(screen.queryByRole('button', { name: /Pinned goals/ })).toBeNull();
    await user.click(screen.getAllByRole('button', { name: /^Pin goal: / })[0] as HTMLElement);
    expect(screen.getByRole('button', { name: /Pinned goals/ })).toBeInTheDocument();
  });

  it('pins up to three goals, keeps them across visits, and jumps to them', async () => {
    const user = userEvent.setup();
    const pinName = (b: HTMLElement) => (b.getAttribute('aria-label') ?? '').replace('Pin goal: ', '');
    // Open side steps listed under "Then" here.
    const store = seeded(stateThrough('c2.good-honest-snake-oil'));
    const { unmount } = render(<App store={store} />);

    // Two steps from Guide rows...
    await go('guide');
    const rows = within(screen.getByRole('region', { name: 'Then' })).getAllByRole('button', { name: /^Pin goal: / });
    const steps = rows.slice(0, 2).map(pinName);
    expect(steps).toHaveLength(2);
    for (const b of rows.slice(0, 2)) await user.click(b);
    // ...and a checklist entry from the 100% tab.
    await go('complete');
    await user.click(screen.getAllByRole('button', { name: 'Show the list' })[0] as HTMLElement);
    const entry = screen.getAllByRole('button', { name: /^Pin goal: / })[0] as HTMLElement;
    const entryName = pinName(entry);
    await user.click(entry);
    expect(screen.getAllByRole('button', { name: /^Pin goal: .*\(all 3 pins in use\)$/ })[0]).toBeDisabled();
    expect(screen.getByRole('button', { name: /^Pinned goals/ })).toHaveTextContent('3 to do');
    unmount();

    // Kept across visits, and each goal jumps to its own tab.
    render(<App store={store} />);
    await go('map');
    const strip = screen.getByRole('button', { name: /^Pinned goals/ });
    if (strip.getAttribute('aria-expanded') === 'false') await user.click(strip);
    const goal = (name: string) =>
      within(screen.getByRole('banner'))
        .getAllByRole('button')
        .find((b) => b.textContent?.includes(name) && !b.getAttribute('aria-label')) as HTMLElement;
    for (const name of [...steps, entryName]) expect(goal(name), name).toBeDefined();

    await user.click(goal(entryName));
    await waitFor(() =>
      expect(within(screen.getByRole('navigation', { name: 'Sections' })).getByRole('link', { name: 'Checklists' })).toHaveAttribute('aria-current', 'page'),
    );
    await waitFor(() => expect(document.activeElement?.tagName).toBe('LI'));
    expect(document.activeElement?.textContent).toContain(entryName);
    expect(document.activeElement).toHaveClass('flash');

    await user.click(goal(steps[0] as string));
    await landedOn(steps[0] as string);
  });

  it('shows a pinned next story mission by its kind only until tapped', async () => {
    const user = userEvent.setup();
    const state = stateThrough('c2.good-honest-snake-oil');
    const view = createView(GRAPH, state);
    const next = GRAPH.nodes.get(view.nextMain as string)?.title as string;
    const store = seeded(state);
    store.setItem('rdr2_companion_ui', JSON.stringify({ pins: [`node:${view.nextMain}`], pinsOpen: true }));
    render(<App store={store} />);
    expect(domText()).not.toContain(next);
    const number = GRAPH.mainNumber.get(view.nextMain as string);
    const strip = screen.getByRole('banner');
    expect(within(strip).getByRole('button', { name: `Unpin goal: Story mission ${number}` })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Tap to show mission name' })[0] as HTMLElement);
    expect(within(strip).getByRole('button', { name: `Unpin goal: ${next}` })).toBeInTheDocument();
  });

  it('counts, never names, a pin outside the view', () => {
    const state = stateThrough('c2.good-honest-snake-oil');
    const store = seeded(state);
    const later = GRAPH.byChapter.get('c4')?.[0] as string;
    store.setItem('rdr2_companion_ui', JSON.stringify({ pins: [`node:${later}`], pinsOpen: true }));
    render(<App store={store} />);
    expect(screen.getByText('1 pinned goal is out of view until you reach it again.')).toBeInTheDocument();
    expect(domText()).not.toContain(GRAPH.nodes.get(later)?.title as string);
  });
});

describe('challenges tab', () => {
  it('leads each category with its active rank', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    await go('challenges');
    expect(screen.getByRole('heading', { name: 'Challenges' })).toBeInTheDocument();
    const active = screen.getByRole('region', { name: 'Active rank: Bandit 1' });
    await user.click(within(active).getByRole('button', { name: 'Mark done: Bandit 1' }));
    expect(screen.getByRole('region', { name: 'Active rank: Bandit 2' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Overall completion' })).not.toHaveAttribute('aria-valuenow', '0');
  });
});

describe('where to find a step', () => {
  it('says where a step starts, jumps to its pin, and waits for a hidden mission to be shown', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(EARLY_C2)} />);
    await go('guide');
    const bill = (await screen.findByRole('heading', { name: 'Next in the story' })).closest('section') as HTMLElement;

    // The next story mission is hidden, and so is where it starts.
    expect(within(bill).queryByText('Where to find it')).toBeNull();
    expect(within(bill).queryByRole('button', { name: 'Show on map' })).toBeNull();
    expect(domText()).not.toContain('wake Uncle by the wagons');

    // A free-time step in the list opens to its start and a jump to the map.
    const row = screen.getAllByText('Smoking and Other Hobbies').map((el) => el.closest('li')).find(Boolean) as HTMLElement;
    await user.click(within(row).getByRole('button', { name: 'How to do it' }));
    expect(within(row).getByText('Phineas T. Ramsbottom, standing near Flatneck Station.')).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'Show on map' }));
    await waitFor(() => expect(window.location.hash).toBe('#map'));
    // The map opens with that step's pin picked out.
    expect(await screen.findByRole('heading', { name: 'Smoking and Other Hobbies' })).toBeInTheDocument();

    // Once the player shows the mission, the handbill says where it starts.
    await go('guide');
    await user.click(screen.getAllByRole('button', { name: 'Tap to show mission name' })[0] as HTMLElement);
    const shown = (await screen.findByRole('heading', { name: 'Next in the story' })).closest('section') as HTMLElement;
    expect(within(shown).getByText('Where to find it')).toBeInTheDocument();
    expect(within(shown).getByText('At camp in the morning: wake Uncle by the wagons.')).toBeInTheDocument();
    expect(within(shown).getByRole('button', { name: 'Show on map' })).toBeInTheDocument();
    expect(within(shown).getByRole('button', { name: 'How to do it' })).toBeInTheDocument();
  });
});

describe('nearby pickups', () => {
  const nearbyButton = () => screen.queryByRole('button', { name: /^Nearby, for 100% \(\d\)$/ });

  it('offers nearby pickups on the handbill as optional, and never while the step is sealed', async () => {
    const user = userEvent.setup();
    // The top step is free time (not the sealed next mission) and starts at the camp, which has pickups near it.
    const state = stateThrough('c2.money-lending-and-other-sins-i-ii');
    expect(recommend(createView(GRAPH, state))[0]?.reason).toBe('high-value');
    const store = seeded(state);
    render(<App store={store} />);
    await go('guide');
    const bill = (await screen.findByRole('heading', { name: 'Worth doing now' })).closest('section') as HTMLElement;
    await user.click(await within(bill).findByRole('button', { name: /^Nearby, for 100% \(\d\)$/ }));
    expect(within(bill).getByText('Optional. None of these is needed to carry on with the story.')).toBeInTheDocument();
    const tick = within(bill).getAllByRole('button', { name: /^Mark done: / }).find(
      (b) => !/^Mark done: (Story mission|Side)/.test(b.getAttribute('aria-label') ?? '') && b.closest('li'),
    ) as HTMLElement;
    const name = (tick.getAttribute('aria-label') ?? '').replace('Mark done: ', '');
    await user.click(tick);
    // Struck, still listed, until the fold is closed.
    expect(within(bill).getByRole('button', { name: `Mark not done: ${name}` })).toBeInTheDocument();
    const saved = JSON.parse(store.getItem(STORAGE_KEY) as string) as CompanionState;
    const checked = SECTIONS.flatMap((s) => s.groups.flatMap((g) => g.items)).find((i) => i.name === name);
    expect(checked && Object.hasOwn(saved.checks, checked.id)).toBe(true);
  });

  it('has no such fold while the step’s name is sealed', async () => {
    render(<App store={seeded(EARLY_C2)} />);
    await go('guide');
    expect(nearbyButton()).toBeNull();
  });
});


describe('the map', () => {
  it('opens on your camp and this stretch’s ride, and the ride list jumps to each stop', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-first-shall-be-last'))} />);
    await go('map');
    const ride = (await screen.findByRole('heading', { name: 'Your ride' })).closest('div')?.parentElement as HTMLElement;
    expect(within(ride).getByText(/^6 stops in this stretch of free time, then the next story mission/)).toBeInTheDocument();
    expect(within(ride).getByText('A Test of Faith')).toBeInTheDocument();
    // The next story mission is in the ride by its kind only, until tapped.
    expect(within(ride).getByRole('button', { name: 'Tap to show mission name' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Stop 1 of your ride: A Test of Faith/ })).toBeInTheDocument();

    await user.click(within(ride).getAllByRole('button', { name: 'Show on map' })[0] as HTMLElement);
    expect(await screen.findByRole('heading', { name: 'A Test of Faith', level: 2 })).toBeInTheDocument();

    // Taken off the map, the ride's numbers go with it.
    await user.click(within(ride).getByRole('button', { name: 'On the map' }));
    expect(within(ride).getByRole('button', { name: 'Off the map' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: /^Stop 1 of your ride/ })).toBeNull();
  });

  it('zooms out no further than the whole map', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-first-shall-be-last'))} />);
    await go('map');
    await user.click(screen.getByRole('button', { name: 'Show the whole map' }));
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeEnabled();
  });
});

// Last, because it opens gates: the gate tests above count which guide modules were imported.
describe('a guide row in an opened part', () => {
  it('puts a finished step’s decision picker on its guide row', async () => {
    const id = 'c4.no-no-and-thrice-no';
    const state = { ...stateThrough(id), unlocked: { c3: 1, c4: 1 } };
    render(<App store={seeded(state)} />);
    await go('guide');
    const decided = createView(GRAPH, state).byId.get(id) as VisibleNode;
    const row = screen.getAllByText(decided.title).map((el) => el.closest('li')).find(Boolean) as HTMLElement;
    expect(within(row).getByRole('group', { name: decided.decision?.prompt })).toBeInTheDocument();
  });

  /** The groups of buttons that record a choice (pressed or not) inside `root`. */
  const recorders = (root: HTMLElement) =>
    [...root.querySelectorAll('fieldset')].filter((f) => f.querySelector('button[aria-pressed]') !== null);

  it('offers one set of buttons for a choice the route records, with the guide’s advice beside it', async () => {
    const user = userEvent.setup();
    const id = 'c4.no-no-and-thrice-no';
    const before = stateThrough(id);
    const decision = createView(GRAPH, before).byId.get(id)?.decision;
    if (!decision) throw new Error('no choice on the step');
    // Recorded, so the choice is off the handbill and the step is a row under Then.
    const state = {
      ...before,
      unlocked: { c3: 1, c4: 1 },
      decisions: { [decision.id]: { option: decision.options[0]?.id as string, at: 1 } },
    };
    render(<App store={seeded(state)} />);
    await go('guide');
    const then = screen.getByRole('region', { name: 'Then' });
    const fold = within(then).queryByRole('button', { name: /^Show \d+ finished steps$/ });
    if (fold) await user.click(fold);
    const title = createView(GRAPH, state).byId.get(id)?.title as string;
    const row = within(then).getByText(title).closest('li') as HTMLElement;
    expect(within(row).getByRole('group', { name: decision.prompt })).toBeInTheDocument();
    await user.click(within(row).getByRole('button', { name: 'How to do it' }));
    expect(within(row).getByRole('button', { name: 'Show the best choice' })).toBeInTheDocument();
    expect(recorders(row)).toHaveLength(1);
    expect(within(row).queryByText('Tap what you chose to log it.')).toBeNull();
  });

  it('does the same on the handbill', async () => {
    const user = userEvent.setup();
    const state = GRAPH.mainline
      .map((id) => stateThrough(id))
      .find((st) => {
        const top = recommend(createView(GRAPH, st), { limit: 1 })[0];
        return top?.reason === 'decision' && top.node.status === 'done';
      }) as CompanionState;
    expect(state).toBeDefined();
    const node = recommend(createView(GRAPH, state), { limit: 1 })[0]?.node as VisibleNode;
    const upTo = GUIDE_CHAPTERS.slice(0, GUIDE_CHAPTERS.indexOf(node.chapter as (typeof GUIDE_CHAPTERS)[number]) + 1);
    expect(upTo.length).toBeGreaterThan(0);
    render(<App store={seeded({ ...state, unlocked: Object.fromEntries(upTo.map((c) => [c, 1])) })} />);
    await go('guide');
    const bill = screen.getByRole('region', { name: 'Remember your choice' });
    await user.click(within(bill).getByRole('button', { name: 'How to do it' }));
    expect(within(bill).getByRole('button', { name: 'Show the best choice' })).toBeInTheDocument();
    expect(recorders(bill)).toHaveLength(1);
    expect(within(bill).queryByText('Tap what you chose to log it.')).toBeNull();
  });

  it('follows the player again once a chapter picked ahead becomes where they are', async () => {
    const user = userEvent.setup();
    const at = GRAPH.mainline.indexOf(firstMainOf('c3'));
    render(<App store={seeded({ ...stateThrough(GRAPH.mainline[at - 2] as string), unlocked: { c3: 1 } })} />);
    await go('guide');
    expect(screen.getByRole('heading', { name: 'Chapter II' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Other chapters' }));
    await user.click(screen.getByRole('button', { name: /^Chapter III/ }));
    expect(screen.getByRole('heading', { name: 'Chapter III' })).toBeInTheDocument();
    expect(screen.queryByText('You are here')).toBeNull();

    // The story reaches the chapter on this page (a backup from another device, restored here)...
    await restore({ ...stateThrough(firstMainOf('c3')), unlocked: { c3: 1 } });
    expect(screen.getAllByRole('heading', { name: 'Chapter III' })[0]).toHaveClass('text-[30px]');
    expect(screen.getByText('You are here')).toBeInTheDocument();
    // ...then moves on again: the page goes with it.
    await restore(stateThrough(firstMainOf('c4')));
    const c4 = GRAPH.chapters.find((c) => c.id === 'c4')?.title as string;
    expect(screen.getAllByRole('heading', { name: c4 })[0]).toHaveClass('text-[30px]');
    expect(screen.getByText('You are here')).toBeInTheDocument();
  });
});
