import { useRef, useState } from 'react';
import type { ImportPreview, ImportResult } from '../engine/storage';
import type { CompanionState } from '../engine/types';
import type { Companion } from '../state/useCompanion';
import { CatchUp, catchUpParts } from './CatchUp';
import { Sheet } from './Sheet';
import { btn, btnPrimary, plural } from './ui';

/** Day-month-year, as the player reads dates. */
const day = (epoch: number): string =>
  new Date(epoch).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

const size = (r: Readonly<Record<string, unknown>>): number => Object.keys(r).length;

/**
 * Backup, restore and settings. Restoring is two steps: the backup is read
 * and compared first, and only a second tap merges it in. The comparison is
 * counts only, so a backup from further along never names anything the
 * player has not reached.
 */
export function BackupSheet({ companion, onClose }: { companion: Companion; onClose: () => void }) {
  const [text, setText] = useState('');
  const [pending, setPending] = useState<{ text: string; preview: ImportPreview } | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const review = (input: string) => {
    setError(null);
    setResult(null);
    setPending(null);
    try {
      setPending({ text: input, preview: companion.previewImport(input) });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const commit = () => {
    if (!pending) return;
    try {
      setResult(companion.importText(pending.text));
      setPending(null);
      setText('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const download = () => {
    const { filename, text: body } = companion.exportFile();
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const on = companion.state.prefs.revealMissionNames;

  return (
    <Sheet title="Backup and restore" onClose={onClose}>
      <p className="text-[15px] text-mute">
        Progress is saved on this device. Export a backup to move it. Restoring merges: it never removes anything you
        have already ticked, and older backups (versions 1 to 4) are upgraded automatically.
      </p>
      {companion.boot.report && companion.boot.source === 'migrated' && (
        <p className="mt-2 text-[15px] text-emerald-ink" role="status">
          Upgraded your saved progress from version {companion.boot.report.fromSchema}. The original was kept.
        </p>
      )}
      {companion.boot.error && <p className="mt-2 text-[15px] text-crimson-ink">{companion.boot.error}</p>}
      {companion.saveError && (
        <p className="mt-2 text-[15px] text-crimson-ink">Could not save: {companion.saveError}. Export a backup now.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={download}>
          Export backup
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          Restore from a file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json,.txt"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void file.text().then(review);
            e.target.value = '';
          }}
        />
      </div>

      <label className="mt-3 flex flex-col gap-1">
        <span className="text-sm font-semibold text-mute">…or paste a backup</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          spellCheck={false}
          className="tap rounded-xl border border-line bg-bg p-3 font-mono text-sm break-all text-ink"
        />
      </label>
      <button type="button" className={`${btn} mt-2`} disabled={!text.trim()} onClick={() => review(text)}>
        Review pasted backup
      </button>

      {error && (
        <p className="mt-3 text-[15px] text-crimson-ink" role="alert">
          {error}
        </p>
      )}
      {pending && (
        <ImportDiff
          preview={pending.preview}
          current={companion.state}
          onConfirm={commit}
          onCancel={() => setPending(null)}
        />
      )}
      {result && (
        <div className="mt-3 rounded-xl border border-emerald/70 p-3 text-[15px]" role="status">
          <p className="font-semibold text-emerald-ink">
            Imported a version {result.migration.fromSchema} backup: {result.merge.addedCompletions} new{' '}
            {result.merge.addedCompletions === 1 ? 'step' : 'steps'}, {result.merge.addedDecisions} new{' '}
            {result.merge.addedDecisions === 1 ? 'choice' : 'choices'}.
          </p>
          <button
            type="button"
            className={`${btn} mt-2`}
            onClick={() => {
              if (companion.undoLastImport()) setResult(null);
            }}
          >
            Undo this import
          </button>
        </div>
      )}

      {catchUpParts(companion.view).length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <CatchUp companion={companion} />
        </div>
      )}

      <section aria-label="Settings" className="mt-5 border-t border-line pt-4">
        <h3 className="mb-2 text-[22px] leading-tight font-semibold">Settings</h3>
        <button
          type="button"
          aria-pressed={on}
          onClick={() => companion.updatePrefs({ revealMissionNames: !on })}
          className={`${on ? btnPrimary : btn} w-full justify-start py-2 text-left`}
        >
          {on ? 'Next mission name: always shown' : 'Next mission name: hidden until tapped'}
        </button>
        <p className="mt-2 text-[15px] text-mute">
          Some mission names hint at what happens. Hidden is safest. Graves always stay hidden until tapped.
        </p>
      </section>
    </Sheet>
  );
}

/** One line of the comparison: what you have, what you would have, and the difference. */
function Row({ label, before, after, note }: { label: string; before: number; after: number; note?: string }) {
  const added = after - before;
  return (
    <div className="grid grid-cols-[1fr_auto] gap-x-3 border-b border-line/60 py-2 last:border-0">
      <dt className="font-semibold">{label}</dt>
      <dd className="text-right tabular-nums">
        {before} → {after}{' '}
        <span className={added > 0 ? 'font-bold text-emerald-ink' : 'text-mute'}>{added > 0 ? `+${added}` : '±0'}</span>
      </dd>
      {note && <dd className="col-span-2 text-sm text-mute">{note}</dd>}
    </div>
  );
}

function ImportDiff({
  preview,
  current,
  onConfirm,
  onCancel,
}: {
  preview: ImportPreview;
  current: CompanionState;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { migration, merge, state: after, incoming } = preview;
  const conflicts = merge.decisionConflicts.length;
  const changes =
    merge.addedCompletions + merge.addedDecisions + merge.addedChecks + merge.addedUnlocks + merge.raisedCounters.length + conflicts;
  return (
    <section aria-label="Before you restore" className="mt-3 rounded-xl border border-brass/60 bg-card-hi p-3 text-[15px]">
      <h3 className="text-[22px] leading-tight font-semibold">Before you restore</h3>
      <p className="text-mute">
        A version {migration.fromSchema} backup
        {incoming.updatedAt > 0 ? `, last saved ${day(incoming.updatedAt)}` : ''}. Here is what merging it would change:
      </p>
      <dl className="mt-2">
        <Row label="Steps done" before={size(current.completed)} after={size(after.completed)} />
        <Row
          label="Choices recorded"
          before={size(current.decisions)}
          after={size(after.decisions)}
          note={
            conflicts > 0
              ? `${plural(conflicts, 'choice differs', 'choices differ')} from yours; the more recently recorded one is kept.`
              : undefined
          }
        />
        <Row label="Checklist ticks" before={size(current.checks)} after={size(after.checks)} />
        <Row label="Guide parts opened" before={size(current.unlocked)} after={size(after.unlocked)} />
      </dl>
      {merge.raisedCounters.length > 0 && (
        <p className="mt-2 text-sm text-mute">
          {plural(merge.raisedCounters.length, 'counter goes', 'counters go')} up to the backup’s higher value.
        </p>
      )}
      {migration.unmapped.length > 0 && (
        <p className="mt-2 text-sm text-mute">
          {plural(migration.unmapped.length, 'old entry', 'old entries')} could not be matched to the current route. They
          are kept in the backup history, not thrown away.
        </p>
      )}
      <p className="mt-2 text-sm text-emerald-ink">
        Nothing you have will be removed. Your current progress is saved first, so you can undo the restore.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={onConfirm} disabled={changes === 0}>
          {changes === 0 ? 'Nothing new to merge' : 'Merge into my progress'}
        </button>
        <button type="button" className={btn} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}
