import { useCallback, useEffect, useMemo, useState } from 'react';
import type { KeyValueStore } from './engine/storage';
import type { VisibleNode } from './engine/graph';
import { useCompanion } from './state/useCompanion';
import { AuditView } from './components/AuditView';
import { CompletionView } from './components/CompletionView';
import { FocusContext, type FocusApi, type FocusRequest } from './components/focus';
import { GuideView } from './components/GuideView';
import { Header, VIEWS, type ViewId } from './components/Header';
import { Hero } from './components/Hero';
import { HuntView } from './components/HuntView';
import { INITIAL_MAP_UI, MapView, type MapUi } from './components/MapView';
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
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [mapUi, setMapUi] = useState<MapUi>(INITIAL_MAP_UI);

  useEffect(() => {
    const onHash = () => setCurrent(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // A pending jump is dropped if the player goes somewhere else first.
  useEffect(() => {
    if (focus && focus.view !== current) setFocus(null);
  }, [current, focus]);

  const isHidden = useCallback(
    (node: VisibleNode) => isTitleHidden(node, state.prefs, revealed),
    [state.prefs, revealed],
  );
  const reveal = useCallback((id: string) => setRevealed((r) => new Set(r).add(id)), []);
  const isRevealed = useCallback((id: string) => revealed.has(id), [revealed]);
  const revealApi = useMemo<RevealApi>(() => ({ isHidden, isRevealed, reveal }), [isHidden, isRevealed, reveal]);
  const actions = useMemo<StepActions>(() => ({ setDone, decide }), [setDone, decide]);

  const jump = useCallback((request: FocusRequest) => {
    setFocus(request);
    setCurrent(request.view);
    if (window.location.hash !== `#${request.view}`) window.location.hash = request.view;
  }, []);
  const settle = useCallback(() => setFocus(null), []);
  const focusApi = useMemo<FocusApi>(() => ({ focus, jump, settle }), [focus, jump, settle]);

  return (
    <RevealContext.Provider value={revealApi}>
      <FocusContext.Provider value={focusApi}>
        <Header current={current} />
        <Hero />
        <main className="mx-auto max-w-[440px] px-4 pt-4 pb-16">
          {current === 'next' && <NextView view={view} actions={actions} />}
          {current === 'route' && <RouteView view={view} actions={actions} />}
          {current === 'guide' && <GuideView companion={companion} actions={actions} />}
          {current === 'map' && <MapView companion={companion} actions={actions} ui={mapUi} setUi={setMapUi} />}
          {current === 'audit' && <AuditView view={view} actions={actions} />}
          {current === 'hunt' && <HuntView companion={companion} />}
          {current === 'complete' && <CompletionView companion={companion} />}
          {current === 'more' && <MoreView companion={companion} />}
        </main>
        <footer className="mx-auto max-w-[440px] border-t border-line px-4 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))] text-sm text-mute">
          Route adapted from the community guide “Best in the West 100%, Logical, and Chronological Order”. Works offline;
          your progress never leaves this device unless you export it.
        </footer>
      </FocusContext.Provider>
    </RevealContext.Provider>
  );
}
