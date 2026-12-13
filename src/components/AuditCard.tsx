import type { ChapterAudit } from '../engine/recommender';
import { NodeTitle } from './reveal';
import { StepRow, type StepActions } from './StepRow';
import { Card, plural, SectionTitle } from './ui';

const PHASE: Record<ChapterAudit['phase'], string> = {
  // Never starting with I or V: read straight after a chapter title, that would spell a later one.
  'in-progress': 'Under way',
  'pre-finale': 'Last chance',
  committed: 'Point of no return passed',
  complete: 'Chapter done',
};

export function AuditCard({
  audit,
  actions,
  automatic = false,
  title,
  extras = { gang: 0, requests: 0 },
}: {
  audit: ChapterAudit;
  actions: StepActions;
  automatic?: boolean;
  /** Heads the card in place of the chapter's title, on a page that already names the chapter. */
  title?: string;
  /**
   * The chapter guide's missable gang activities and camp requests still
   * unticked: the audit knows only route steps, so the page counts these.
   */
  extras?: { readonly gang: number; readonly requests: number };
}) {
  const atRisk = [
    extras.gang > 0 ? plural(extras.gang, 'gang activity', 'gang activities') : null,
    extras.requests > 0 ? plural(extras.requests, 'camp request') : null,
  ].filter((part): part is string => part !== null);
  const clear = audit.clear && atRisk.length === 0;
  const tone = audit.phase === 'pre-finale' && !clear ? 'alert' : clear ? 'ok' : 'plain';
  return (
    <Card tone={tone}>
      {title ? (
        <SectionTitle>{title}</SectionTitle>
      ) : (
        <h2 className="font-display text-[28px] leading-none">{audit.title}</h2>
      )}
      <p className={`${title ? '-mt-2' : 'mt-1'} text-[15px] text-mute italic`}>{automatic ? 'Pre-finale missables audit' : PHASE[audit.phase]}</p>
      {title && (
        <p className="mt-1 text-[15px] text-mute">Checked against your progress: only steps you have reached are named.</p>
      )}
      {audit.phase === 'pre-finale' && audit.pointOfNoReturn && (
        <p className="mt-1 text-[15px]">
          Before you start <NodeTitle node={audit.pointOfNoReturn} className="font-semibold" inline />, finish
          anything below: leftovers from this chapter are lost after it.
        </p>
      )}
      {audit.clear &&
        audit.missed.length === 0 &&
        (clear ? (
          <p className="mt-3 font-semibold text-sage">All clear: nothing missable left in this chapter.</p>
        ) : (
          <p className="mt-3 font-semibold">No missable route steps left.</p>
        ))}
      {audit.outstanding.length > 0 && (
        <ol className="mt-3 flex flex-col gap-1">
          {audit.outstanding.map((n) => (
            <StepRow key={n.id} node={n} actions={actions} />
          ))}
        </ol>
      )}
      {audit.hiddenMissables > 0 && (
        <p className="mt-2 text-sm text-mute">
          {audit.hiddenMissables} more missable {audit.hiddenMissables === 1 ? 'step' : 'steps'} due in this chapter will
          appear as you progress.
        </p>
      )}
      {audit.unrecordedDecisions.length > 0 && (
        <ol className="mt-3 flex flex-col gap-1">
          {audit.unrecordedDecisions.map((n) => (
            <StepRow key={n.id} node={n} actions={actions} />
          ))}
        </ol>
      )}
      {atRisk.length > 0 && (
        <p className="mt-3 text-[15px] font-semibold text-crimson-ink">
          {/* The automatic card heads the page; this one sits after the folds. */}
          Also missable, in the folds {automatic ? 'below' : 'above'}: {atRisk.join(', ')}.
        </p>
      )}
      {audit.notes.length > 0 && (
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-[15px] text-paper">
          {audit.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {audit.missed.length > 0 && (
        <p className="mt-3 text-sm text-mute">
          Missed in this chapter: {audit.missed.length}. They stay listed in the Guide.
        </p>
      )}
    </Card>
  );
}
