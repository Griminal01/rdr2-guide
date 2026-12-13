import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KeyValueStore } from './engine/storage';
import type { VisibleNode } from './engine/graph';
import { overallProgress } from './data/progress';
import { activeFilterCount, NO_FILTERS, type Filters } from './state/filters';
import { useCompanion } from './state/useCompanion';
import { AuditView } from './components/AuditView';
import { BackupSheet } from './components/BackupSheet';
import { ChallengesView } from './components/ChallengesView';
import { CompletionView } from './components/CompletionView';
import { FilterSheet } from './components/FilterSheet';
import { FiltersContext, type FiltersApi } from './components/filtering';
import { FocusContext, type FocusApi, type FocusRequest } from './components/focus';
import { GuideView } from './components/GuideView';
import { BottomTabs, GuideNav, Header, TABS, VIEWS, type SheetId, type ViewId } from './components/Header';
import { HuntView } from './components/HuntView';
import { INITIAL_MAP_UI, type MapUi } from './components/mapUi';
import { NextView } from './components/NextView';
import { PinnedStrip, PinsContext, type PinsApi } from './components/pins';
import { RevealContext, isTitleHidden, type RevealApi } from './components/reveal';
import { RouteView } from './components/RouteView';
import { GuideStepsProvider } from './components/whereToFind';
import type { StepActions } from './components/StepRow';

// The map's drawing and its outlines are the heaviest part of the app: they
// load when the Map tab first opens (and are precached for offline use).
const MapView = lazy(() => import('./components/MapView').then((m) => ({ default: m.MapView })));

const viewFromHash = (): ViewId => {
  const id = window.location.hash.slice(1);
  return (VIEWS as readonly string[]).includes(id) ? (id as ViewId) : 'next';
};

const GUIDE_VIEWS = TABS[0]?.views ?? [];

export function App({ store }: { store?: KeyValueStore }) {
  const companion = useCompanion(store);
  const { view, state, setDone, decide } = companion;
  const [current, setCurrent] = useState<ViewId>(viewFromHash);
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [mapUi, setMapUi] = useState<MapUi>(INITIAL_MAP_UI);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sheet, setSheet] = useState<SheetId | null>(null);
  // Goes up by one each time the Guide tab is tapped (wired to the tab in the next step).
  const [home] = useState(0);

  // Where the page was when a sheet opened, and which button opened it, so
  // closing the sheet puts both back.
  const returnTo = useRef<{ y: number; restore: boolean } | null>(null);
  const triggers = { filter: useRef<HTMLButtonElement>(null), backup: useRef<HTMLButtonElement>(null) };
  const lastSheet = useRef<SheetId | null>(null);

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

  const closeSheet = useCallback((restore = true) => {
    if (returnTo.current) returnTo.current = { ...returnTo.current, restore };
    setSheet(null);
  }, []);

  const openSheet = useCallback(
    (id: SheetId) => {
      if (sheet === id) return closeSheet();
      if (sheet === null) returnTo.current = { y: window.scrollY, restore: true };
      lastSheet.current = id;
      setSheet(id);
    },
    [sheet, closeSheet],
  );

  // Opening a sheet shows it at the top of the page; closing it puts the
  // player back where they were (unless they jumped somewhere new) and hands
  // focus back to the button that opened it.
  useLayoutEffect(() => {
    if (sheet !== null) {
      window.scrollTo(0, 0);
      return;
    }
    const back = returnTo.current;
    returnTo.current = null;
    if (!back) return;
    if (back.restore) {
      window.scrollTo(0, back.y);
      if (lastSheet.current) triggers[lastSheet.current].current?.focus({ preventScroll: true });
    }
    // `triggers` only holds refs, so it is left out of the dependencies.
  }, [sheet]);

  const jump = useCallback(
    (request: FocusRequest) => {
      if (sheet !== null) closeSheet(false);
      setFocus(request);
      setCurrent(request.view);
      if (window.location.hash !== `#${request.view}`) window.location.hash = request.view;
    },
    [sheet, closeSheet],
  );
  const settle = useCallback(() => setFocus(null), []);
  const focusApi = useMemo<FocusApi>(() => ({ focus, jump, settle }), [focus, jump, settle]);

  // A new tab starts at its top, unless a jump is taking the player somewhere.
  const shownView = useRef(current);
  useLayoutEffect(() => {
    if (shownView.current === current) return;
    shownView.current = current;
    if (sheet !== null) closeSheet(false);
    if (!focus) window.scrollTo(0, 0);
    // Only a change of view should do this, so nothing else is listed.
  }, [current]);

  const filtersApi = useMemo<FiltersApi>(
    () => ({ filters, setFilters, openSheet: () => openSheet('filter') }),
    [filters, openSheet],
  );
  const pinsApi = useMemo<PinsApi>(() => ({ pins: companion.ui.pins, toggle: companion.togglePin }), [companion.ui.pins, companion.togglePin]);
  const progress = useMemo(() => overallProgress(view, state), [view, state]);

  return (
    <RevealContext.Provider value={revealApi}>
      <FocusContext.Provider value={focusApi}>
        <FiltersContext.Provider value={filtersApi}>
          <PinsContext.Provider value={pinsApi}>
            <GuideStepsProvider unlocked={state.unlocked}>
              <Header
                progress={progress}
                sheet={sheet}
                onSheet={openSheet}
                filterCount={activeFilterCount(filters)}
                triggers={triggers}
              >
                <PinnedStrip view={view} state={state} open={companion.ui.pinsOpen} onOpen={companion.setPinsOpen} />
              </Header>

              {sheet === 'filter' && <FilterSheet companion={companion} onPick={jump} onClose={() => closeSheet()} />}
              {sheet === 'backup' && <BackupSheet companion={companion} onClose={() => closeSheet()} />}

              {/* Set aside, not unmounted, while a sheet is open: nothing is lost underneath. */}
              <main hidden={sheet !== null} className="mx-auto max-w-[440px] px-4 pt-4 pb-8">
                {GUIDE_VIEWS.includes(current) && <GuideNav current={current} />}
                {current === 'next' && <NextView companion={companion} actions={actions} />}
                {current === 'route' && <RouteView view={view} actions={actions} />}
                {current === 'guide' && <GuideView companion={companion} actions={actions} home={home} />}
                {current === 'audit' && <AuditView view={view} actions={actions} />}
                {current === 'complete' && <CompletionView companion={companion} />}
                {current === 'hunt' && <HuntView companion={companion} />}
                {current === 'challenges' && <ChallengesView companion={companion} />}
                {current === 'map' && (
                  <Suspense fallback={<p className="text-mute">Loading the map…</p>}>
                    <MapView companion={companion} actions={actions} ui={mapUi} setUi={setMapUi} />
                  </Suspense>
                )}
              </main>
              <footer
                hidden={sheet !== null}
                className="mx-auto max-w-[440px] border-t border-line px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] text-sm text-mute"
              >
                Route adapted from the community guide “Best in the West 100%, Logical, and Chronological Order”. Works
                offline; your progress never leaves this device unless you export it.
              </footer>
              {sheet !== null && <div className="pb-[calc(6rem+env(safe-area-inset-bottom))]" aria-hidden="true" />}
              <BottomTabs current={current} />
            </GuideStepsProvider>
          </PinsContext.Provider>
        </FiltersContext.Provider>
      </FocusContext.Provider>
    </RevealContext.Provider>
  );
}
