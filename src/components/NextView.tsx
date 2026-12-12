import type { SpoilerSafeView } from '../engine/graph';
import { preFinaleAudit, recommend } from '../engine/recommender';
import { AuditCard } from './AuditView';
import { NodeTitle, kindLabel } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { Card, ReasonChip, SectionTitle } from './ui';

export function NextView({ view, actions }: { view: SpoilerSafeView; actions: StepActions }) {
  const audit = preFinaleAudit(view);
  const recs = recommend(view, { limit: 6 });
  const chapter = view.chapters.find((c) => c.isCurrent);

  return (
    <div className="flex flex-col gap-4">
      {audit && <AuditCard audit={audit} actions={actions} automatic />}

      <Card>
        <SectionTitle>Recommended next</SectionTitle>
        {view.complete ? (
          <p className="text-mute">Every story mission is ticked off. Well ridden.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {recs.map((r) => (
              <li key={r.node.id} className="flex gap-3">
                <TickButton node={r.node} actions={actions} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-mute uppercase">
                    <ReasonChip reason={r.reason} />
                    {kindLabel(r.node)}
                  </span>
                  <NodeTitle node={r.node} className="font-medium" />
                  <p className="text-sm text-[#d8cfc4]">{r.detail}</p>
                  {r.extras.map((e) => (
                    <p key={e} className="text-sm text-mute">
                      {e}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      {chapter && (
        <Card>
          <p className="text-sm font-semibold text-[#e7b9ad]">You are here</p>
          <h2 className="font-display text-2xl">{chapter.title}</h2>
          <p className="text-mute">{chapter.camp}</p>
          <dl className="mt-2 grid gap-1 text-[15px] text-[#d8cfc4]">
            {chapter.length && <Fact label="Length">{chapter.length}</Fact>}
            {chapter.roam && <Fact label="Where to roam">{chapter.roam}</Fact>}
            {chapter.honour && <Fact label="Honour (optional role-play)">{chapter.honour}</Fact>}
          </dl>
        </Card>
      )}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="inline font-semibold text-ink">{label}: </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}
