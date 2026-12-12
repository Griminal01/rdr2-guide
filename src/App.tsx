import { useCallback, useEffect, useMemo, useState } from 'react';
import type { KeyValueStore } from './engine/storage';
import type { VisibleNode } from './engine/graph';
import { useCompanion } from './state/useCompanion';
import { AuditView } from './components/AuditView';
import { Header, VIEWS, type ViewId } from './components/Header';
import { Hero } from './components/Hero';
import { MoreView } from './components/MoreView';
import { NextView } from './components/NextView';
import { RevealContext, isTitleHidden, type RevealApi } from './components/reveal';
import { RouteView } from './components/RouteView';
import type { StepActions } from './components/StepRow';

const viewFromHash = (): ViewId => {
  const id = window.location.hash.slice(1);
  return VIEWS.some((v) => v.id === id) ? (id as ViewId) : 'next';
};

export function App({ store }: { store?: KeyValueStore }) {
  const companion = useCompanion(store);
  const { view, state, setDone, decide } = companion;
  const [current, setCurrent] = useState<ViewId>(viewFromHash);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    const onHash = () => setCurrent(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const isHidden = useCallback(
    (node: VisibleNode) => isTitleHidden(node, state.prefs, revealed),
    [state.prefs, revealed],
  );
  const reveal = useCallback((id: string) => setRevealed((r) => new Set(r).add(id)), []);
  const revealApi = useMemo<RevealApi>(() => ({ isHidden, reveal }), [isHidden, reveal]);
  const actions = useMemo<StepActions>(() => ({ setDone, decide }), [setDone, decide]);

  return (
    <RevealContext.Provider value={revealApi}>
      <Header current={current} />
      <Hero />
      <main className="mx-auto max-w-[440px] px-4 pt-4 pb-16">
        {current === 'next' && <NextView view={view} actions={actions} />}
        {current === 'route' && <RouteView view={view} actions={actions} />}
        {current === 'audit' && <AuditView view={view} actions={actions} />}
        {current === 'more' && <MoreView companion={companion} />}
      </main>
      <footer className="mx-auto max-w-[440px] border-t border-line px-4 pt-6 pb-12 text-sm text-mute">
        Route adapted from the community guide “Best in the West 100%, Logical, and Chronological Order”. Works offline;
        your progress never leaves this device unless you export it.
      </footer>
    </RevealContext.Provider>
  );
}
