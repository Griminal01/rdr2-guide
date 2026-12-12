// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { GRAPH } from './data';
import { createView } from './engine/graph';
import { createEmptyState } from './engine/state';
import { STORAGE_KEY, type KeyValueStore } from './engine/storage';
import type { CompanionState } from './engine/types';
import { V1_PAGE_DEFAULT } from './engine/__fixtures__/legacy-backups';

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

async function go(view: 'next' | 'route' | 'audit' | 'more') {
  await act(async () => {
    window.location.hash = `#${view}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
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
  const hidden = [...GRAPH.nodes.values()].filter((n) => !view.byId.has(n.id));

  it.each(['next', 'route', 'audit', 'more'] as const)('renders nothing locked on the %s view', async (name) => {
    render(<App store={seeded(state)} />);
    await go(name);
    const text = domText();

    // Node ids are derived from titles, so they must never reach the DOM.
    expect(text).not.toMatch(/(?:^|[^a-z0-9])(?:c[1-6]|e[12])\.[a-z]/);
    for (const node of hidden) {
      if (!visibleTitles.includes(node.title)) expect(text, node.id).not.toContain(node.title);
    }
    for (const ch of GRAPH.chapters.filter((c) => !view.chapters.some((v) => v.id === c.id))) {
      expect(text, ch.id).not.toContain(ch.camp);
      expect(text, ch.id).not.toContain(ch.title);
    }
  });

  it('keeps the next story mission’s name out of the DOM until tapped', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(state)} />);
    const next = GRAPH.nodes.get(view.nextMain as string)?.title as string;
    expect(domText()).not.toContain(next);

    await user.click(screen.getAllByRole('button', { name: 'Tap to show mission name' })[0] as HTMLElement);
    expect(domText()).toContain(next);
  });

  it('only searches what has been reached', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(state)} />);
    await go('route');
    const search = screen.getByRole('searchbox');
    await user.type(search, 'Shady Belle');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing you have reached matches that.');
    await user.clear(search);
    await user.type(search, 'valentine');
    expect(screen.getByRole('status')).not.toHaveTextContent('Nothing');
  });
});

describe('mobile rules', () => {
  it.each(['next', 'route', 'audit', 'more'] as const)(
    'gives every interactive element on the %s view a 44 × 44 px target',
    async (name) => {
      render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
      await go(name);
      const interactive = document.querySelectorAll<HTMLElement>(
        'button, a[href], input:not([aria-hidden="true"]), textarea, select, summary',
      );
      expect(interactive.length).toBeGreaterThan(0);
      for (const el of interactive) expect(el.className, el.outerHTML.slice(0, 120)).toMatch(/(^|\s)tap(\s|$)/);
    },
  );

  it('never locks the document’s scroll', async () => {
    const user = userEvent.setup();
    render(<App store={seeded(stateThrough('c2.the-spines-of-america'))} />);
    for (const name of ['next', 'route', 'audit', 'more'] as const) {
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
    await go('more');
    await user.click(screen.getByRole('textbox'));
    await user.paste(JSON.stringify(V1_PAGE_DEFAULT));
    await user.click(screen.getByRole('button', { name: 'Import pasted backup' }));
    expect(screen.getByText(/Imported a version 1 backup: 7 new steps/)).toBeInTheDocument();

    await go('next');
    const here = screen.getByText('You are here').closest('section') as HTMLElement;
    expect(within(here).getByText('Chapter II')).toBeInTheDocument();
  });

  it('upgrades a legacy value found in storage on first load', () => {
    const store = new MemoryStore();
    store.setItem(STORAGE_KEY, JSON.stringify(V1_PAGE_DEFAULT));
    render(<App store={store} />);
    expect(store.getItem(`${STORAGE_KEY}.legacy-v1`)).toBe(JSON.stringify(V1_PAGE_DEFAULT));
    expect(screen.getByText('Chapter II')).toBeInTheDocument();
  });
});
