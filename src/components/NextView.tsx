import { useState } from 'react';
import type { Companion } from '../state/useCompanion';
import { preFinaleAudit, recommend } from '../engine/recommender';
import { AuditCard } from './AuditView';
import { CatchUp, catchUpParts } from './CatchUp';
import { NodeTitle, kindLabel } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { Card, ReasonChip, SectionTitle } from './ui';

export function NextView({ companion, actions }: { companion: Companion; actions: StepActions }) {
  const { view } = companion;
  // A first visit, with nothing ticked yet: say how this works, and offer to
  // catch up. Decided once per visit so the card stays put while it is used.
  const [welcome] = useState(() => view.doneSteps === 0 && catchUpParts(view).length > 0);
  const audit = preFinaleAudit(view);
  const recs = recommend(view, { limit: 6 });
  const chapter = view.chapters.find((c) => c.isCurrent);

  return (
    <div className="flex flex-col gap-4">
      {welcome && (
        <Card>
          <SectionTitle>New here?</SectionTitle>
          <p className="-mt-1 mb-4 text-[15px] text-[#d8cfc4]">
            Tick each step as you finish it in the game. The guide moves on with you, and anything you have not reached
            stays hidden, even the next story mission’s name until you tap it.
          </p>
          <CatchUp companion={companion} />
        </Card>
      )}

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
