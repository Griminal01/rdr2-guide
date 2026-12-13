import type { SpoilerSafeView } from '../engine/graph';
import { auditAll } from '../engine/recommender';
import { AuditCard } from './AuditCard';
import type { StepActions } from './StepRow';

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
