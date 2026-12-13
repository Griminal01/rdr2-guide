import { useId, useState } from 'react';
import { preFinaleAudit, recommend } from '../engine/recommender';
import type { Companion } from '../state/useCompanion';
import { AuditCard } from './AuditCard';
import { CatchUp, catchUpParts } from './CatchUp';
import { Handbill } from './Handbill';
import { kindLabel, NodeTitle } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { Card, ReasonChip, SectionTitle } from './ui';
import { WhereToFindFold } from './whereToFind';

export function NextView({ companion, actions }: { companion: Companion; actions: StepActions }) {
  const { view } = companion;
  // A first visit, with nothing ticked yet: say how this works, and offer to
  // catch up. Decided once per visit so the card stays put while it is used.
  const [welcome] = useState(() => view.doneSteps === 0 && catchUpParts(view).length > 0);
  const audit = preFinaleAudit(view);
  const recs = recommend(view, { limit: 6 });
  const [first, ...rest] = recs;
  const chapter = view.chapters.find((c) => c.isCurrent);
  const chapterHeading = useId();

  return (
    <div className="flex flex-col gap-5">
      {welcome && (
        <Card>
          <SectionTitle>New here?</SectionTitle>
          <p className="-mt-1 mb-4 text-paper">
            Tick each step as you finish it in the game. The guide moves on with you, and anything you have not reached
            stays hidden, even the next story mission’s name until you tap it.
          </p>
          <CatchUp companion={companion} />
        </Card>
      )}

      {audit && <AuditCard audit={audit} actions={actions} automatic />}

      {view.complete ? (
        <Card>
          <SectionTitle>The story is done</SectionTitle>
          <p className="text-paper">Every story mission is ticked off. Well ridden.</p>
        </Card>
      ) : (
        first && <Handbill key={first.node.id} rec={first} actions={actions} companion={companion} />
      )}

      {rest.length > 0 && (
        <Card>
          <SectionTitle>After that</SectionTitle>
          <ol className="flex flex-col">
            {rest.map((r) => (
              <li key={r.node.id} className="flex gap-3 border-b border-line/70 py-3 last:border-b-0">
                <TickButton node={r.node} actions={actions} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-mute italic">
                    <ReasonChip reason={r.reason} />
                    {kindLabel(r.node)}
                  </span>
                  <NodeTitle node={r.node} className="text-[17px] leading-snug font-medium" />
                  <p className="text-[15px] text-paper">{r.detail}</p>
                  {r.extras.map((e) => (
                    <p key={e} className="text-[15px] text-mute">
                      {e}
                    </p>
                  ))}
                  <WhereToFindFold node={r.node} />
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {chapter && (
        <section aria-labelledby={chapterHeading} className="border-t border-line pt-5">
          <h2 id={chapterHeading} className="font-display text-[30px] leading-none">
            {chapter.title}
          </h2>
          <p className="mt-1 text-mute italic">
            <span className="font-semibold text-brass not-italic">You are here</span>, camped at {chapter.camp}
          </p>
          <dl className="mt-3 grid gap-2 text-[16px] text-paper">
            {chapter.length && <Fact label="How long it lasts">{chapter.length}</Fact>}
            {chapter.roam && <Fact label="Where to roam">{chapter.roam}</Fact>}
            {chapter.honour && <Fact label="Honour, if you play a part">{chapter.honour}</Fact>}
          </dl>
        </section>
      )}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="text-[14px] text-mute italic">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
