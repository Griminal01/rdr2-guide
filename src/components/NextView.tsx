import { useId, useState } from 'react';
import { preFinaleAudit, recommend, type Recommendation, type RecommendationReason } from '../engine/recommender';
import type { Companion } from '../state/useCompanion';
import { AuditCard } from './AuditView';
import { CatchUp, catchUpParts } from './CatchUp';
import { accessibleName, kindLabel, NodeTitle, useReveal } from './reveal';
import { TickButton, type StepActions } from './StepRow';
import { btnPrimary, Card, ReasonChip, SectionTitle, TickMark } from './ui';
import { WhereToFind, WhereToFindFold } from './whereToFind';

/** What the handbill announces, by why the step comes first. */
const HEADLINE: Readonly<Record<RecommendationReason, string>> = {
  missable: 'Before it’s gone',
  'high-value': 'Worth doing now',
  decision: 'Remember your choice',
  story: 'Next in the story',
  side: 'Free time',
};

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
        first && <Handbill key={first.node.id} rec={first} actions={actions} />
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

/**
 * The one thing to do now, printed like a handbill: what kind of next it is
 * in wood type, the step itself (its name sealed if it is the next story
 * mission), why, and a full-width button to tick it off.
 */
function Handbill({ rec, actions }: { rec: Recommendation; actions: StepActions }) {
  const headingId = useId();
  const { isHidden } = useReveal();
  const { node } = rec;
  const missable = rec.reason === 'missable';
  return (
    <section
      aria-labelledby={headingId}
      className={`bill-in rounded-xl border p-1 ${missable ? 'border-crimson' : 'border-brass-deep'} bg-card`}
    >
      <div className={`rounded-[9px] border px-4 pt-4 pb-4 ${missable ? 'border-crimson/45' : 'border-brass-deep/45'}`}>
        <p className="text-[15px] text-mute italic">{kindLabel(node)}</p>
        <h2 id={headingId} className={`mt-1 font-display text-[34px] leading-[1.05] ${missable ? 'text-crimson-ink' : 'text-brass'}`}>
          {node.collection && (rec.reason === 'side' || rec.reason === 'high-value') ? 'Start a collection' : HEADLINE[rec.reason]}
        </h2>
        <div className="mt-3 flex flex-col text-[22px] leading-snug">
          <NodeTitle node={node} className="font-semibold text-ink" />
        </div>
        <p className="mt-2 text-paper">{rec.detail}</p>
        {rec.extras.map((e) => (
          <p key={e} className="mt-1 text-[15px] text-mute">
            {e}
          </p>
        ))}
        <WhereToFind node={node} />
        <button
          type="button"
          aria-pressed={false}
          aria-label={`Mark done: ${accessibleName(node, isHidden(node))}`}
          onClick={() => actions.setDone(node.id, true)}
          className={`${btnPrimary} mt-4 h-12 w-full text-[18px]`}
        >
          <TickMark />
          Mark done
        </button>
      </div>
    </section>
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
