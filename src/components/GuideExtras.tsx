import type { ReactNode } from 'react';
import type { CampRequest, CompanionActivity } from '../data/chapters/types';
import type { GuideChapterId } from '../data/chapters';
import type { CompanionState } from '../engine/types';
import { guideExtraId } from '../data/pinLayers';
import type { ErrandEntry } from '../state/guidePage';
import type { Companion } from '../state/useCompanion';
import { useFocusTarget } from './focus';
import { Detail, useExpandOnFocus } from './GuideSteps';
import { MapLink } from './whereToFind';
import { CheckButton, Disclosure, struck } from './ui';

export const isChecked = (state: CompanionState, id: string): boolean => Object.hasOwn(state.checks, id);

function ExtraRow({
  checkId,
  label,
  kicker,
  title,
  done,
  onToggle,
  children,
  details,
  as: Tag = 'li',
  className = '',
}: {
  checkId: string;
  label: string;
  kicker: ReactNode;
  title: string;
  done: boolean;
  onToggle: () => void;
  children?: ReactNode;
  details: ReactNode;
  as?: 'li';
  className?: string;
}) {
  const ref = useFocusTarget<HTMLLIElement>('guide', checkId);
  const [expanded, setExpanded] = useExpandOnFocus(checkId, true);
  return (
    <Tag ref={ref} tabIndex={-1} className={`flex gap-3 ${className}`}>
      <CheckButton done={done} label={label} onToggle={onToggle} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 break-words">
        <span className="text-[15px] italic">{kicker}</span>
        <span className={`text-[17px] leading-snug ${done ? struck : 'font-semibold'}`}>{title}</span>
        {children}
        <Disclosure label="Details" open={expanded} onToggle={setExpanded}>
          {details}
        </Disclosure>
      </div>
    </Tag>
  );
}

export function ErrandRow({ entry, companion }: { entry: ErrandEntry; companion: Companion }) {
  const { errand, key: id, done } = entry;
  return (
    <ExtraRow
      checkId={id}
      label={`Stop and do this: ${errand.title}`}
      kicker={<span className="text-brass">Stop and do this</span>}
      title={errand.title}
      done={done}
      onToggle={() => companion.check(id, !done)}
      className="my-1 rounded-lg border border-dashed border-brass/60 bg-brass/[0.05] p-2"
      details={
        <>
          <ol className="list-decimal pl-5 text-[15px] text-paper">
            {errand.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          {errand.spot && <MapLink spot={errand.spot} />}
        </>
      }
    >
      <p className="text-sm text-paper">{errand.why}</p>
    </ExtraRow>
  );
}

export function CompanionRow({
  activity,
  chapter,
  companion,
}: {
  activity: CompanionActivity;
  chapter: GuideChapterId;
  companion: Companion;
}) {
  const id = guideExtraId(chapter, 'companion', activity.id);
  const done = isChecked(companion.state, id);
  return (
    <ExtraRow
      checkId={id}
      label={`${activity.companion}: ${activity.title}`}
      kicker={<span className="text-sky">With {activity.companion}</span>}
      title={activity.title}
      done={done}
      onToggle={() => companion.check(id, !done)}
      details={
        <>
          <Detail label="How">
            <p>{activity.how}</p>
          </Detail>
          {activity.reward && (
            <Detail label="Reward">
              <p>{activity.reward}</p>
            </Detail>
          )}
          {activity.spot && <MapLink spot={activity.spot} />}
        </>
      }
    >
      <p className="text-sm text-mute">When: {activity.when}</p>
      {activity.missable && !done && <p className="text-sm font-semibold text-crimson-ink">Missable: {activity.missable}</p>}
    </ExtraRow>
  );
}

export function RequestRow({ request, chapter, companion }: { request: CampRequest; chapter: GuideChapterId; companion: Companion }) {
  const id = guideExtraId(chapter, 'request', request.id);
  const done = isChecked(companion.state, id);
  return (
    <ExtraRow
      checkId={id}
      label={`${request.who}: ${request.request}`}
      kicker={<span className="text-sky">{request.who} asks</span>}
      title={request.request}
      done={done}
      onToggle={() => companion.check(id, !done)}
      details={
        <>
          <Detail label="How">
            <p>{request.how}</p>
          </Detail>
          <Detail label="Reward">
            <p>{request.reward}</p>
          </Detail>
        </>
      }
    >
      {request.missable && !done && <p className="text-sm font-semibold text-crimson-ink">Missable: {request.missable}</p>}
    </ExtraRow>
  );
}
