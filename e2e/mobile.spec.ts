import { expect, test, type Locator, type Page } from '@playwright/test';
import { GRAPH } from '../src/data';
import { createEmptyState } from '../src/engine/state';
import { V3_BACKUP } from '../src/engine/__fixtures__/legacy-backups';

/**
 * The mobile rules from CLAUDE.md, checked in a real browser at 412 × 915
 * with touch: no sideways scrolling on any screen, the page itself scrolls
 * (with a real touch swipe) on every tab and after every sheet closes, no
 * request leaves the origin, and an old (v3) backup restores intact.
 */

const STORAGE_KEY = 'rdr2_companion_state';
const VIEWS = ['guide', 'lists', 'complete', 'hunt', 'challenges', 'map'] as const;

/** Everything up to and including the given story mission done. */
function through(mainId: string): string {
  const cut = GRAPH.position.get(mainId) as number;
  const completed = Object.fromEntries(GRAPH.order.slice(0, cut + 1).map((id) => [id, 1765540000000]));
  return JSON.stringify({ ...createEmptyState(1765540000000), completed });
}
const midChapterTwo = (): string => through('c2.the-spines-of-america');
/** Far enough in that every tab is taller than the screen (the Guide on a reached chapter whose guide is gated). */
const midChapterThree = (): string => through('c3.a-short-walk-in-a-pretty-town');

async function seed(page: Page, value: string | null): Promise<void> {
  await page.addInitScript(
    ([key, v]) => {
      // Only on the first load of the test, so a reload keeps what the app saved.
      if (v !== null && sessionStorage.getItem('seeded') === null) {
        localStorage.setItem(key, v);
        sessionStorage.setItem('seeded', '1');
      }
    },
    [STORAGE_KEY, value] as const,
  );
}

async function open(page: Page, view: (typeof VIEWS)[number]): Promise<void> {
  await page.goto(`./#${view}`);
  await expect(page.getByRole('heading', { name: 'RDR2 Guide' })).toBeVisible();
  await expect(page.getByText(/^Loading the (map|guide)…$/)).toHaveCount(0);
}

/**
 * Taps where a finger would, without Playwright first scrolling the element
 * into view (which, for the sticky header, would move the page under test).
 */
async function tap(page: Page, target: Locator): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('Nothing to tap');
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

const bottomTabs = (page: Page) => page.getByRole('navigation', { name: 'Sections', exact: true });

async function expectNoHorizontalOverflow(page: Page, where: string): Promise<void> {
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    body: document.body.scrollWidth,
  }));
  expect(widths.scroll, `${where}: page scrollWidth`).toBe(widths.client);
  expect(widths.body, `${where}: body scrollWidth`).toBeLessThanOrEqual(widths.client);
}

async function expectBodyNotLocked(page: Page, where: string): Promise<void> {
  const styles = await page.evaluate(() => {
    const read = (el: Element) => {
      const s = getComputedStyle(el);
      return { overflowY: s.overflowY, position: s.position };
    };
    return { html: read(document.documentElement), body: read(document.body) };
  });
  for (const [el, s] of Object.entries(styles)) {
    expect(['hidden', 'scroll', 'auto'], `${where}: ${el} overflow-y`).not.toContain(s.overflowY);
    expect(s.position, `${where}: ${el} position`).not.toBe('fixed');
  }
}

/**
 * A real touch swipe upwards (the finger moves up, the page moves down): raw
 * touch events, as a finger sends them, so the browser's own scrolling has to
 * do the work. (Chromium's synthesised gestures do not scroll in headless mode.)
 */
async function swipeUp(page: Page, distance = 500): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  const x = 206;
  const start = 760;
  const steps = 12;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: start }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: start - (distance * i) / steps }],
    });
  }
  // Hold the finger still before lifting it, so there is no fling: a tap
  // during momentum would only stop it, as on a phone.
  await page.waitForTimeout(150);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: start - distance }] });
  await page.waitForTimeout(150);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
  await page.waitForTimeout(100);
}

async function expectSwipeScrolls(page: Page, where: string): Promise<void> {
  const { room, before } = await page.evaluate(() => ({
    room: document.documentElement.scrollHeight - window.innerHeight - window.scrollY,
    before: window.scrollY,
  }));
  expect(room, `${where}: the page is taller than the screen`).toBeGreaterThan(60);
  await swipeUp(page);
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { message: `${where}: a swipe scrolls the page` })
    .toBeGreaterThan(before + Math.min(100, room * 0.8));
}

test.describe('every tab at 412 × 915', () => {
  for (const view of VIEWS) {
    test(`${view}: no sideways scroll, native vertical scroll, nothing fetched elsewhere`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL as string).origin;
      const foreign: string[] = [];
      page.on('request', (r) => {
        const url = r.url();
        if (!url.startsWith(origin) && !url.startsWith('data:') && !url.startsWith('blob:')) foreign.push(url);
      });
      await seed(page, midChapterThree());
      await open(page, view);

      await expectNoHorizontalOverflow(page, view);
      await expectBodyNotLocked(page, view);
      // The index fits on one screen: there is nothing to swipe.
      if (view !== 'lists') await expectSwipeScrolls(page, view);
      await expectNoHorizontalOverflow(page, `${view} after scrolling`);

      // The header stays put while the document scrolls under it; the tabs stay on the bottom edge.
      await expect(page.getByRole('banner')).toBeInViewport();
      const tabs = bottomTabs(page);
      await expect(tabs).toBeInViewport();
      const box = await tabs.boundingBox();
      expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBe(915);
      expect(foreign).toEqual([]);
    });
  }

  test('every visible control is at least 44 × 44 px', async ({ page }) => {
    await seed(page, midChapterTwo());
    for (const view of VIEWS) {
      await open(page, view);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('button, a[href], input:not([aria-hidden="true"]), textarea, select, summary')]
          .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed')
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5))
          .map(({ el, r }) => `${el.tagName} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}" ${r.width}×${r.height}`),
      );
      expect(small, view).toEqual([]);
    }
  });
});

test.describe('old addresses', () => {
  for (const old of ['next', 'route', 'audit']) {
    test(`the old address #${old} opens the Guide`, async ({ page }) => {
      await seed(page, midChapterTwo());
      await page.goto(`./#${old}`);
      await expect(page.getByRole('heading', { name: 'Then' })).toBeVisible();
      await expect(page).toHaveURL(/#guide$/);
    });
  }
});

test.describe('the first screenful of the Guide', () => {
  test('puts “Mark done” on the handbill in view mid-chapter, clear of the bottom tabs', async ({ page }) => {
    await seed(page, midChapterTwo());
    await open(page, 'guide');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const bill = page.getByRole('region', {
      name: /^(Before it’s gone|Worth doing now|Remember your choice|Next in the story|Free time|Start a collection)$/,
    });
    const done = bill.getByRole('button', { name: /^Mark done: / });
    await expect(done).toHaveCount(1);
    await expect(done).toBeInViewport({ ratio: 1 });
    const button = await done.boundingBox();
    const tabs = await bottomTabs(page).boundingBox();
    if (!button || !tabs) throw new Error('Nothing to measure');
    expect(button.y + button.height, 'the button ends above the bottom tabs').toBeLessThanOrEqual(tabs.y);
    expect(await page.evaluate(() => window.scrollY), 'nothing scrolled').toBe(0);
  });
});

test.describe('the last-chance card', () => {
  test('keeps a space either side of the sealed slip in its sentence', async ({ page }) => {
    // The next story mission is the chapter's point of no return.
    const pnr = GRAPH.mainline.indexOf('c2.the-sheep-and-the-goats');
    await seed(page, through(GRAPH.mainline[pnr - 1] as string));
    await open(page, 'guide');
    const sentence = page.locator('p', { hasText: 'Before you start' });
    await expect(sentence.getByRole('button', { name: 'Tap to show mission name' })).toBeVisible();
    const gaps = await sentence.evaluate((p) => {
      const slip = p.querySelector('button') as HTMLElement;
      const box = slip.getBoundingClientRect();
      const edge = (node: Node, at: 'end' | 'start') => {
        const range = document.createRange();
        const len = node.textContent?.trimEnd().length ?? 0;
        if (at === 'end') range.setStart(node, len - 1), range.setEnd(node, len);
        else range.setStart(node, 0), range.setEnd(node, 1);
        return range.getBoundingClientRect();
      };
      return {
        before: box.left - edge(slip.previousSibling as Node, 'end').right,
        after: edge(slip.nextSibling as Node, 'start').left - box.right,
      };
    });
    expect(gaps.before, 'space before the slip').toBeGreaterThanOrEqual(3);
    expect(gaps.after, 'space after the slip').toBeGreaterThanOrEqual(3);
  });
});

test.describe('the edges of the supported range', () => {
  for (const width of [390, 440]) {
    test(`no sideways scroll on any screen at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await seed(page, midChapterTwo());
      for (const view of VIEWS) {
        await open(page, view);
        await expectNoHorizontalOverflow(page, `${view} at ${width}`);
      }
      await tap(page, page.getByRole('button', { name: 'Backup and restore' }));
      await expectNoHorizontalOverflow(page, `backup sheet at ${width}`);
    });
  }
});

test.describe('sheets never trap the page', () => {
  for (const sheet of ['Search and filter', 'Backup and restore'] as const) {
    for (const how of ['Close button', 'Escape key'] as const) {
      test(`${sheet}, closed with the ${how}`, async ({ page }) => {
        await seed(page, midChapterTwo());
        await open(page, 'guide');
        // Unfold the finished steps so the page is long enough to scroll.
        await tap(page, page.getByRole('button', { name: /^Show \d+ finished steps$/ }));
        await swipeUp(page, 700);
        const before = await page.evaluate(() => window.scrollY);
        expect(before).toBeGreaterThan(200);

        await tap(page, page.getByRole('button', { name: sheet }));
        const region = page.getByRole('region', { name: sheet });
        await expect(region).toBeVisible();
        await expect(region).toBeInViewport();
        await expectBodyNotLocked(page, `${sheet} open`);
        await expectNoHorizontalOverflow(page, `${sheet} open`);

        if (how === 'Close button') await tap(page, region.getByRole('button', { name: 'Close' }));
        else await page.keyboard.press('Escape');
        await expect(region).toHaveCount(0);

        // Back where the player was, and the page still scrolls under a finger.
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 5);
        await expectBodyNotLocked(page, `${sheet} closed`);
        await expectNoHorizontalOverflow(page, `${sheet} closed`);
        const after = await page.evaluate(() => window.scrollY);
        await swipeUp(page, 400);
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(after + 100);
      });
    }
  }

  test('the page scrolls on every tab after a sheet has been opened and closed', async ({ page }) => {
    await seed(page, midChapterTwo());
    await open(page, 'guide');
    await tap(page, page.getByRole('button', { name: 'Backup and restore' }));
    await tap(page, page.getByRole('region', { name: 'Backup and restore' }).getByRole('button', { name: 'Close' }));
    await tap(page, page.getByRole('button', { name: 'Search and filter' }));
    await page.keyboard.press('Escape');
    for (const tab of ['Guide', 'Checklists', 'Map'] as const) {
      const link = bottomTabs(page).getByRole('link', { name: tab, exact: true });
      await tap(page, link);
      await expect(link).toHaveAttribute('aria-current', 'page');
      // The map and the guides load on first use: measure the page once they're in.
      await expect(page.getByText(/^Loading the (map|guide)…$/)).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      if (tab !== 'Checklists') await expectSwipeScrolls(page, `${tab} after sheets`);
      await expectNoHorizontalOverflow(page, `${tab} after sheets`);
    }
  });
});

test.describe('restoring a v3 backup', () => {
  test('shows the difference first, then merges it intact and keeps it across a reload', async ({ page }) => {
    await seed(page, null);
    await open(page, 'guide');
    await tap(page, page.getByRole('button', { name: 'Backup and restore' }));
    const sheet = page.getByRole('region', { name: 'Backup and restore' });
    await sheet.getByRole('textbox').fill(JSON.stringify(V3_BACKUP));
    await sheet.getByRole('button', { name: 'Review pasted backup' }).click();

    const diff = sheet.getByRole('region', { name: 'Before you restore' });
    const steps = Object.keys(V3_BACKUP.progress).length;
    await expect(diff).toContainText('A version 3 backup, last saved 12/12/2025');
    await expect(diff).toContainText(`0 → ${steps} +${steps}`);
    await expectNoHorizontalOverflow(page, 'import diff');
    // Nothing written yet.
    expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBeNull();

    await diff.getByRole('button', { name: 'Merge into my progress' }).click();
    await expect(sheet.getByRole('status').filter({ hasText: 'Imported a version 3 backup' })).toContainText(
      `${steps} new steps`,
    );

    const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), STORAGE_KEY);
    expect(saved.schema).toBe(5);
    expect(Object.keys(saved.completed).sort()).toEqual(Object.keys(V3_BACKUP.progress).sort());
    expect(saved.counters).toMatchObject({ 'cigarette-cards': 12, 'dinosaur-bones': 3 });
    // The device's own settings win over a backup's.
    expect(saved.prefs.revealMissionNames).toBe(false);
    expect(saved.legacy.at(-1)?.fromSchema).toBe(3);

    await page.reload();
    await expect(page.getByText('You are here')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Chapter II', exact: true })).toBeVisible();
    const complete = bottomTabs(page).getByRole('link', { name: 'Checklists', exact: true });
    await tap(page, complete);
    await expect(complete).toHaveAttribute('aria-current', 'page');
    await tap(page, page.getByRole('link', { name: /^100% checklists/ }));
    await expect(page.getByRole('heading', { name: 'What 100% means' })).toBeVisible();
    await expectSwipeScrolls(page, 'after restore');
  });
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });

  test('the installed app opens and loads a guide chapter with the network off', async ({ page, context }) => {
    await seed(page, midChapterTwo());
    await open(page, 'guide');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise<void>((resolve) => navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true }));
      }
      return reg.active?.state;
    });
    await context.setOffline(true);
    // Reopen the Guide (./#guide) from the service worker alone.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'RDR2 Guide' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Then' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'How to do it' }).first()).toBeVisible();
    await expect(page.getByText('Loading the guide…')).toHaveCount(0);
  });
});
