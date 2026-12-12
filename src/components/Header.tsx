import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { formatPercent, type Progress } from '../data/progress';

/** Every screen, by hash. The Guide tab holds four of them. */
export const VIEWS = ['next', 'guide', 'route', 'audit', 'complete', 'hunt', 'challenges', 'map'] as const;
export type ViewId = (typeof VIEWS)[number];

export type TabId = 'guide' | 'complete' | 'hunt' | 'challenges' | 'map';

export const TABS: readonly { id: TabId; label: string; href: ViewId; views: readonly ViewId[] }[] = [
  { id: 'guide', label: 'Guide', href: 'next', views: ['next', 'guide', 'route', 'audit'] },
  { id: 'complete', label: '100%', href: 'complete', views: ['complete'] },
  { id: 'hunt', label: 'Hunting', href: 'hunt', views: ['hunt'] },
  { id: 'challenges', label: 'Challenges', href: 'challenges', views: ['challenges'] },
  { id: 'map', label: 'Map', href: 'map', views: ['map'] },
];

export const GUIDE_SECTIONS: readonly { id: ViewId; label: string }[] = [
  { id: 'next', label: 'Next' },
  { id: 'guide', label: 'Chapters' },
  { id: 'route', label: 'Route' },
  { id: 'audit', label: 'Audit' },
];

export type SheetId = 'filter' | 'backup';

/**
 * Keeps `--header-h` on the root element equal to the header's height, so
 * `scroll-padding-top` (and every jump) clears the sticky header however tall
 * the pinned strip makes it. A custom property, never an overflow rule.
 */
function useHeaderHeight(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--header-h', `${Math.round(el.getBoundingClientRect().height)}px`);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}

function IconButton({
  label,
  expanded,
  badge,
  onClick,
  buttonRef,
  children,
}: {
  label: string;
  expanded: boolean;
  badge?: number;
  onClick: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
  children: ReactNode;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={badge ? `${label} (${badge} on)` : label}
      aria-expanded={expanded}
      onClick={onClick}
      className={`tap relative flex items-center justify-center rounded-xl border ${
        expanded ? 'border-brass bg-brass/15 text-brass' : 'border-line bg-card/70 text-ink'
      }`}
    >
      {children}
      {badge ? (
        <span
          className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-brass text-[11px] font-bold text-bg"
          aria-hidden="true"
        >
          {badge}
        </span>
      ) : null}
    </button>
  );
}

/**
 * Sticky, not fixed, and frosted: the document scrolls underneath it. Holds
 * the title, the two sheet buttons, the live progress bar and the pinned
 * goals strip.
 */
export function Header({
  progress,
  sheet,
  onSheet,
  filterCount,
  triggers,
  children,
}: {
  progress: Progress;
  sheet: SheetId | null;
  onSheet: (id: SheetId) => void;
  filterCount: number;
  triggers: Readonly<Record<SheetId, RefObject<HTMLButtonElement | null>>>;
  /** The pinned strip. */
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useHeaderHeight(ref);
  const percent = formatPercent(progress.ratio);
  const breakdown = progress.parts.map((p) => `${p.label} ${p.done} of ${p.total}`).join(', ');

  return (
    <header
      ref={ref}
      className="sticky top-0 z-30 border-b border-line/80 bg-bg/75 pt-[env(safe-area-inset-top)] backdrop-blur-md backdrop-saturate-150"
    >
      <div className="mx-auto max-w-[440px] px-3">
        <div className="flex items-center gap-2 pt-1.5">
          <h1 className="min-w-0 flex-1 truncate font-display text-[22px] leading-none text-brass">RDR2 Guide</h1>
          <IconButton
            label="Search and filter"
            expanded={sheet === 'filter'}
            badge={filterCount}
            onClick={() => onSheet('filter')}
            buttonRef={triggers.filter}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15 15l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </IconButton>
          <IconButton
            label="Backup and restore"
            expanded={sheet === 'backup'}
            onClick={() => onSheet('backup')}
            buttonRef={triggers.backup}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path
                d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 002 2h10a2 2 0 002-2v-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </IconButton>
        </div>
        <div className="flex items-center gap-3 py-2">
          <div
            role="progressbar"
            aria-label="Overall completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress.ratio * 1000) / 10}
            aria-valuetext={`${percent}: ${breakdown}`}
            className="h-2 flex-1 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-brass transition-[width] duration-500"
              style={{ width: `${progress.ratio * 100}%` }}
            />
          </div>
          <span className="min-w-[3.5rem] text-right text-sm font-bold tabular-nums text-brass" aria-hidden="true">
            {percent}
          </span>
        </div>
        {children}
      </div>
    </header>
  );
}

const TAB_ICON: Readonly<Record<TabId, ReactNode>> = {
  guide: <path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z" />,
  complete: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12.5l2.5 2.5 4.5-5" />
    </>
  ),
  hunt: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
    </>
  ),
  challenges: <path d="M8 4h8v4a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 12v4M8 20h8M10 16h4v4h-4z" />,
  map: <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />,
};

/**
 * The five tabs, fixed to the bottom edge (the nav, never the body). Padded
 * for the home bar; every tab is at least 44 × 44 px with 8 px between.
 */
export function BottomTabs({ current }: { current: ViewId }) {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-bg/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md backdrop-saturate-150"
    >
      <ul className="mx-auto grid max-w-[440px] grid-cols-5 gap-2 px-1 py-1">
        {TABS.map((t) => {
          const on = t.views.includes(current);
          return (
            <li key={t.id} className="min-w-0">
              <a
                href={`#${t.href}`}
                aria-current={on ? 'page' : undefined}
                className={`tap flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-tight font-semibold ${
                  on ? 'bg-brass/15 text-brass' : 'text-mute'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {TAB_ICON[t.id]}
                </svg>
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Next, Chapters, Route and Audit: the four screens of the Guide tab. In the flow, not sticky. */
export function GuideNav({ current }: { current: ViewId }) {
  return (
    <nav aria-label="Guide sections" className="mb-4 grid grid-cols-4 gap-2 rounded-2xl border border-line bg-card p-1">
      {GUIDE_SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-current={current === s.id ? 'page' : undefined}
          className={`tap flex items-center justify-center rounded-xl text-[15px] font-semibold ${
            current === s.id ? 'bg-brass text-bg' : 'text-mute'
          }`}
        >
          {s.label}
        </a>
      ))}
    </nav>
  );
}
