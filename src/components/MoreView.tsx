import { useRef, useState } from 'react';
import { COUNTERS } from '../data';
import type { ImportResult } from '../engine/storage';
import type { Companion } from '../state/useCompanion';
import { btn, btnPrimary, Card, SectionTitle } from './ui';

export function MoreView({ companion }: { companion: Companion }) {
  return (
    <div className="flex flex-col gap-4">
      <Options companion={companion} />
      <Collectibles companion={companion} />
      <Backup companion={companion} />
    </div>
  );
}

function Options({ companion }: { companion: Companion }) {
  const on = companion.state.prefs.revealMissionNames;
  return (
    <Card>
      <SectionTitle>Options</SectionTitle>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => companion.updatePrefs({ revealMissionNames: !on })}
        className={on ? btnPrimary : btn}
      >
        {on ? 'Next mission name: always shown' : 'Next mission name: hidden until tapped'}
      </button>
      <p className="mt-2 text-[15px] text-mute">
        Some mission names hint at what happens. Hidden is safest. Graves always stay hidden until tapped.
      </p>
    </Card>
  );
}

function Collectibles({ companion }: { companion: Companion }) {
  return (
    <Card>
      <SectionTitle>Quick counters</SectionTitle>
      <p className="-mt-2 mb-3 text-[15px] text-mute">
        Running totals, kept from older backups. For item-by-item lists with locations, use the 100% tab.
      </p>
      <ul className="flex flex-col gap-3">
        {COUNTERS.map((c) => {
          const value = Math.min(c.total, companion.state.counters[c.key] ?? 0);
          return (
            <li key={c.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
              <div>
                <b className="font-semibold">{c.label}</b>
                <div className="font-bold tabular-nums text-mute">
                  {value} / {c.total}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={btn}
                  aria-label={`One less: ${c.label}`}
                  onClick={() => companion.setCount(c.key, value - 1)}
                >
                  −
                </button>
                <button
                  type="button"
                  className={btn}
                  aria-label={`One more: ${c.label}`}
                  onClick={() => companion.setCount(c.key, Math.min(c.total, value + 1))}
                >
                  +
                </button>
              </div>
              <div className="col-span-2 h-2 overflow-hidden rounded-full bg-[#2a2420]" aria-hidden="true">
                <i className="block h-full bg-blood" style={{ width: `${(value / c.total) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Backup({ companion }: { companion: Companion }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runImport = (input: string) => {
    setError(null);
    setResult(null);
    try {
      setResult(companion.importText(input));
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

  return (
    <Card>
      <SectionTitle>Backup and restore</SectionTitle>
      <p className="text-[15px] text-mute">
        Progress is saved on this device. Export a backup to move it. Importing merges: it never removes anything you
        have already ticked, and older companion backups (v1 to v3) are upgraded automatically.
      </p>
      {companion.boot.report && companion.boot.source === 'migrated' && (
        <p className="mt-2 text-[15px] text-sage" role="status">
          Upgraded your saved progress from version {companion.boot.report.fromSchema}. The original was kept.
        </p>
      )}
      {companion.boot.error && <p className="mt-2 text-[15px] text-[#f0a49a]">{companion.boot.error}</p>}
      {companion.saveError && (
        <p className="mt-2 text-[15px] text-[#f0a49a]">Could not save: {companion.saveError}. Export a backup now.</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={download}>
          Export backup
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          Import a file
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
            if (file) void file.text().then(runImport);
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
          className="tap rounded-xl border border-line bg-bg p-3 font-mono text-sm text-ink"
        />
      </label>
      <button type="button" className={`${btn} mt-2`} disabled={!text.trim()} onClick={() => runImport(text)}>
        Import pasted backup
      </button>

      {error && (
        <p className="mt-3 text-[15px] text-[#f0a49a]" role="alert">
          {error}
        </p>
      )}
      {result && (
        <div className="mt-3 rounded-xl border border-sage/50 p-3 text-[15px]" role="status">
          <p className="font-semibold text-sage">
            Imported a version {result.migration.fromSchema} backup: {result.merge.addedCompletions} new{' '}
            {result.merge.addedCompletions === 1 ? 'step' : 'steps'}, {result.merge.addedDecisions} new{' '}
            {result.merge.addedDecisions === 1 ? 'choice' : 'choices'}.
          </p>
          {result.migration.unmapped.length > 0 && (
            <p className="text-mute">
              {result.migration.unmapped.length} legacy {result.migration.unmapped.length === 1 ? 'entry' : 'entries'}{' '}
              could not be matched. They are kept in the backup history, not thrown away.
            </p>
          )}
          {result.merge.decisionConflicts.length > 0 && (
            <p className="text-mute">
              {result.merge.decisionConflicts.length} recorded{' '}
              {result.merge.decisionConflicts.length === 1 ? 'choice differed' : 'choices differed'}; the more recent was
              kept.
            </p>
          )}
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
    </Card>
  );
}
