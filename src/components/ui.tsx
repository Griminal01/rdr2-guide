import type { ReactNode } from 'react';
import type { RecommendationReason } from '../engine/recommender';

/**
 * Shared class strings. Every interactive element includes `tap` (44 × 44 px).
 * Radii follow what a thing is: controls 8 px, stamps 3 px, sheets and boxed
 * notices 12 to 16 px. Ledger sections have no box at all.
 */
export const btn =
  'tap inline-flex items-center justify-center gap-2 rounded-lg border border-edge/70 bg-transparent px-4 font-semibold text-ink active:bg-card-hi disabled:opacity-50';
export const btnPrimary =
  'tap inline-flex items-center justify-center gap-2 rounded-lg border border-brass bg-brass px-4 font-semibold text-bg active:bg-brass-deep';
export const btnGhost = 'tap inline-flex items-center justify-center rounded-lg px-3 font-semibold text-mute';

/** A sealed slip: the button that shows a name the player chose to keep hidden. */
export const slip =
  'tap -ml-1 inline-flex items-center gap-2 self-start rounded-md border border-dashed border-brass-deep bg-brass/[0.08] px-3 text-left font-semibold text-brass';

/** The wax seal on a slip. */
export function Seal() {
  return <span className="size-2.5 shrink-0 rounded-full bg-crimson ring-2 ring-crimson/30" aria-hidden="true" />;
}

/** A finished entry is struck through in the ledger, not hidden. */
export const struck = 'text-mute line-through decoration-brass-deep decoration-[1.5px]';

/**
 * A section of the ledger. Plain sections are ruled off from the one above,
 * with no box; notices that must not be missed (alert) or that report a clear
 * result (ok) are boxed in their colour.
 */
export function Card({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'alert' | 'ok' }) {
  if (tone === 'alert') {
    return <section className="rounded-xl border border-crimson/80 bg-crimson/[0.07] p-4">{children}</section>;
  }
  if (tone === 'ok') {
    return <section className="rounded-xl border border-emerald/80 bg-emerald/[0.08] p-4">{children}</section>;
  }
  return <section className="border-t border-line pt-5 first:border-t-0 first:pt-1">{children}</section>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-[26px] leading-tight font-semibold tracking-[-0.01em] text-ink">{children}</h2>;
}

/** Why something is recommended, as a small printed stamp. */
const REASON: Record<RecommendationReason, { label: string; className: string }> = {
  missable: { label: 'Missable', className: 'border-crimson bg-crimson text-ink' },
  'high-value': { label: 'High value', className: 'border-brass text-brass' },
  decision: { label: 'Your choice', className: 'border-sky text-sky' },
  story: { label: 'Story', className: 'border-ink/70 text-ink' },
  side: { label: 'Free time', className: 'border-edge text-mute' },
};

const stamp = 'inline-flex items-center rounded-[3px] border px-1.5 text-[13px] leading-5 font-semibold not-italic';

export function ReasonChip({ reason }: { reason: RecommendationReason }) {
  const r = REASON[reason];
  return <span className={`${stamp} ${r.className}`}>{r.label}</span>;
}

/** The tick in a ledger box, drawn rather than set. */
export function TickMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
      <path
        d="M4.5 12.8c1.6 1.2 3 2.7 4.3 4.6C11.4 12.2 14.8 8 19.8 4.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The box itself: empty is an outline, ticked is brass ink. */
export const tickBox = (done: boolean) =>
  `tap relative flex size-11 shrink-0 items-center justify-center self-start rounded-md border-2 ${
    done ? 'border-brass bg-brass/15 text-brass' : 'border-edge bg-transparent'
  }`;

/** A square tick for reference items (checklist entries, detours, satchels). */
export function CheckButton({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={`${done ? 'Mark not done' : 'Mark done'}: ${label}`}
      onClick={onToggle}
      className={tickBox(done)}
    >
      {done && <TickMark />}
    </button>
  );
}

/**
 * An in-flow disclosure. Unlike a closed `<details>`, whose contents still sit
 * in the DOM, the body here is not rendered at all until it is opened, so
 * anything behind it stays out of the page until the player asks for it.
 */
export function Disclosure({
  label,
  children,
  open,
  onToggle,
  className = '',
}: {
  label: ReactNode;
  children: ReactNode;
  open: boolean;
  onToggle: (open: boolean) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onToggle(!open)}
        className="tap -ml-1 flex items-center gap-2 rounded-lg px-1 text-left text-[15px] font-semibold text-sky"
      >
        <svg viewBox="0 0 12 12" className={`size-3 shrink-0 ${open ? 'rotate-90' : ''}`} aria-hidden="true">
          <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        {label}
      </button>
      {open && <div className="mt-1 flex flex-col gap-2">{children}</div>}
    </div>
  );
}

export function Chip({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'alert' | 'ok' | 'brass' }) {
  const c =
    tone === 'alert'
      ? 'border-crimson bg-crimson text-ink'
      : tone === 'ok'
        ? 'border-emerald-ink/80 text-emerald-ink'
        : tone === 'brass'
          ? 'border-brass text-brass'
          : 'border-edge text-paper';
  return <span className={`${stamp} ${c}`}>{children}</span>;
}

/** Plural helper: `plural(3, 'pelt')` is "3 pelts". */
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
