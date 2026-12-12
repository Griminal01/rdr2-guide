import type { ReactNode } from 'react';
import type { RecommendationReason } from '../engine/recommender';

/** Shared class strings. Every interactive element includes `tap` (44 × 44 px). */
export const btn =
  'tap inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 font-semibold text-ink active:bg-card-hi disabled:opacity-50';
export const btnPrimary =
  'tap inline-flex items-center justify-center gap-2 rounded-xl border border-blood bg-blood px-4 font-semibold text-white active:bg-blood-deep';
export const btnGhost = 'tap inline-flex items-center justify-center rounded-xl px-3 font-semibold text-mute';

export function Card({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'alert' | 'ok' }) {
  const border = tone === 'alert' ? 'border-blood/70' : tone === 'ok' ? 'border-sage/50' : 'border-line';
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
