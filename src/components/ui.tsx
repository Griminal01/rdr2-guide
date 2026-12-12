import type { ReactNode } from 'react';
import type { RecommendationReason } from '../engine/recommender';

/** Shared class strings. Every interactive element includes `tap` (44 × 44 px). */
export const btn =
  'tap inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 font-semibold text-ink active:bg-card-hi disabled:opacity-50';
export const btnPrimary =
  'tap inline-flex items-center justify-center gap-2 rounded-xl border border-brass bg-brass px-4 font-semibold text-bg active:bg-brass-deep';
export const btnGhost = 'tap inline-flex items-center justify-center rounded-xl px-3 font-semibold text-mute';

export function Card({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'alert' | 'ok' }) {
  const border = tone === 'alert' ? 'border-blood/70' : tone === 'ok' ? 'border-emerald/70' : 'border-line';
  return <section className={`rounded-2xl border ${border} bg-card p-4`}>{children}</section>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 font-display text-2xl leading-tight">{children}</h2>;
}

const REASON: Record<RecommendationReason, { label: string; className: string }> = {
  missable: { label: 'Missable', className: 'bg-blood text-white' },
  'high-value': { label: 'High value', className: 'bg-brass text-bg' },
  decision: { label: 'Your choice', className: 'bg-sky text-bg' },
  story: { label: 'Story', className: 'bg-ink text-bg' },
  side: { label: 'Free time', className: 'bg-line text-ink' },
};

export function ReasonChip({ reason }: { reason: RecommendationReason }) {
  const r = REASON[reason];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.className}`}>{r.label}</span>;
}

/** A square tick for reference items (checklist entries, detours, satchels). */
export function CheckButton({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={done}
      aria-label={`${done ? 'Mark not done' : 'Mark done'}: ${label}`}
      onClick={onToggle}
      className={`tap relative flex size-11 shrink-0 items-center justify-center self-start rounded-xl border-2 ${
        done ? 'border-emerald bg-emerald' : 'border-[#5b524c] bg-transparent'
      }`}
    >
      {done && (
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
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
      ? 'bg-blood text-white'
      : tone === 'ok'
        ? 'bg-emerald text-bg'
        : tone === 'brass'
          ? 'bg-brass text-bg'
          : 'bg-line text-ink';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c}`}>{children}</span>;
}

/** Plural helper: `plural(3, 'pelt')` is "3 pelts". */
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
