import { useEffect, useMemo, useState } from 'react';
import { loadGuide, type GuideChapterId, type ResolvedGuide } from '../data/chapters';
import { loadMemorialSites } from '../data/completion';
import type { ChecklistSection } from '../data/model';

/**
 * Loads gated content on demand. Nothing is imported until its gate is open;
 * a guide loaded once stays cached for the session (closing the gate again
 * hides it, because callers only ask for open ids).
 */
const guideCache = new Map<GuideChapterId, ResolvedGuide>();
let memorialCache: ChecklistSection | null = null;

export interface LazyGuides {
  readonly guides: ReadonlyMap<GuideChapterId, ResolvedGuide>;
  readonly loading: boolean;
  readonly error: string | null;
}

export function useGuides(ids: readonly GuideChapterId[], unlocked: Readonly<Record<string, number>>): LazyGuides {
  const key = ids.join(',');
  const [, setVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    const missing = key === '' ? [] : (key.split(',') as GuideChapterId[]).filter((id) => !guideCache.has(id));
    if (missing.length === 0) return;
    Promise.all(missing.map((id) => loadGuide(id, unlocked).then((g) => guideCache.set(id, g))))
      .then(() => live && setVersion((v) => v + 1))
      .catch((e: unknown) => live && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
    // `unlocked` is only read to re-check the gate; `key` already changes when it matters.
  }, [key]);

  const guides = new Map<GuideChapterId, ResolvedGuide>();
  for (const id of ids) {
    const g = guideCache.get(id);
    if (g) guides.set(id, g);
  }
  return { guides, loading: guides.size < ids.length && error === null, error };
}

/** The memorial sites list, loaded only once `open` (the epilogue gate) is true. */
export function useMemorialSites(open: boolean): ChecklistSection | null {
  const [section, setSection] = useState<ChecklistSection | null>(open ? memorialCache : null);
  useEffect(() => {
    if (!open) return;
    if (memorialCache) {
      setSection(memorialCache);
      return;
    }
    let live = true;
    void loadMemorialSites().then((s) => {
      memorialCache = s;
      if (live) setSection(s);
    });
    return () => {
      live = false;
    };
  }, [open]);
  return useMemo(() => (open ? section : null), [open, section]);
}
