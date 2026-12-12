import type { SpoilerSafeView } from '../engine/graph';
import { auditAll, type ChapterAudit } from '../engine/recommender';
import { NodeTitle } from './reveal';
import { StepRow, type StepActions } from './StepRow';
import { Card } from './ui';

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
}: {
  audit: ChapterAudit;
  actions: StepActions;
  automatic?: boolean;
}) {
  const tone = audit.phase === 'pre-finale' && !audit.clear ? 'alert' : audit.clear ? 'ok' : 'plain';
  return (
    <Card tone={tone}>
      <h2 className="font-display text-[28px] leading-none">{audit.title}</h2>
      <p className="mt-1 text-[15px] text-mute italic">{automatic ? 'Pre-finale missables audit' : PHASE[audit.phase]}</p>
      {audit.phase === 'pre-finale' && audit.pointOfNoReturn && (
        <p className="mt-1 text-[15px]">
          Before you start <NodeTitle node={audit.pointOfNoReturn} className="font-semibold" />, finish anything below:
          leftovers from this chapter are lost after it.
        </p>
      )}
      {audit.clear && audit.missed.length === 0 && (
        <p className="mt-3 font-semibold text-sage">All clear: nothing missable left in this chapter.</p>
      )}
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
      {audit.notes.length > 0 && (
        <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-[15px] text-paper">
          {audit.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {audit.missed.length > 0 && (
        <p className="mt-3 text-sm text-mute">
          Missed in this chapter: {audit.missed.length}. They stay listed on the route.
        </p>
      )}
    </Card>
  );
}

export function AuditView({ view, actions }: { view: SpoilerSafeView; actions: StepActions }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] text-mute">
        Missables are checked chapter by chapter. Only chapters you have reached are audited.
      </p>
      {auditAll(view).map((a) => (
        <AuditCard key={a.chapter} audit={a} actions={actions} />
      ))}
    </div>
  );
}
